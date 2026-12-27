// Extensions written out: the test suite imports this module through Node's
// type stripping, which resolves specifiers literally. See tsconfig.json.
import { buildNewSchedule, isoAfterMonths, MAX_MONTHS, parseDate } from "./loan.ts";
import {
  absoluteUrl, PAGE_LABELS, PAGE_META, PAGES, TOOL_PAGES, type Lang, type Page,
} from "./routes.ts";
import { reviewedFor } from "./rules.ts";
import { calculatePayrollWithholding } from "./statutory.ts";

/**
 * The calculators, offered to an agent running in the reader's browser.
 *
 * WebMCP (`navigator.modelContext`) lets a page hand an in-browser assistant a
 * set of named functions instead of leaving it to guess at the form: which
 * field is the rate, whether the term is in months or years, where the result
 * is printed. The tools below call the same engines the pages call, so an
 * answer obtained this way is the answer the page would have shown.
 *
 * THE CONSTRAINT THE REST OF THE SITE KEEPS STILL HOLDS. Nothing here opens a
 * connection: a tool is a function call inside this tab, and what it is given
 * goes no further than the engines. The content security policy would refuse a
 * request anyway (`connect-src 'self'`), and no tool tries.
 *
 * WHY ONLY THESE. Each tool is a calculation whose inputs can be stated in a
 * sentence without a ruling hidden in them. The settlement, the year-end bonus
 * and the annual return each ask the reader to choose between readings the
 * pages spend paragraphs explaining — which day the service is measured at,
 * whether a cycle was already paid — and a tool that took those decisions
 * silently would be handing out the one thing this project refuses to: a
 * figure without the rule behind it. For those, `list_calculators` sends the
 * agent to the page.
 *
 * Every result carries the address of the page that explains it and the same
 * notice the footer carries, because an agent relays what it is given and
 * nothing else.
 */

type JsonSchema = Record<string, unknown>;
type ToolResult = { content: { type: "text"; text: string }[] };

export type AgentTool = {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  annotations: { readOnlyHint: true };
  execute: (input: Record<string, unknown>) => ToolResult;
  /** The same answer before it is serialised, for the tests. */
  run: (input: Record<string, unknown>) => Record<string, unknown>;
};

const NOTICE = {
  es: "Estimación educativa; no sustituye asesoría financiera, contable o legal.",
  en: "Educational estimate; not a substitute for financial, accounting or legal advice.",
} as const;

const round2 = (value: number) => Math.round(value * 100) / 100;

/** A finite number inside a range, or an error an agent can act on. */
function numberIn(input: Record<string, unknown>, key: string, min: number, max: number) {
  const value = input[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new Error(`"${key}" must be a number between ${min} and ${max}`);
  }
  return value;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const FREQUENCIES = ["monthly", "fortnightly", "weekly"] as const;

function explained(lang: Lang, page: Page, result: Record<string, unknown>) {
  const reviewed = reviewedFor(page);
  return {
    ...result,
    currency: "USD",
    explainedAt: absoluteUrl(lang, page),
    ...(reviewed === undefined ? {} : { rulesLastVerified: reviewed }),
    notice: NOTICE[lang],
  };
}

function tool(definition: Omit<AgentTool, "execute" | "annotations">): AgentTool {
  return {
    ...definition,
    annotations: { readOnlyHint: true },
    execute: (input) => ({
      content: [{ type: "text", text: JSON.stringify(definition.run(input ?? {})) }],
    }),
  };
}

export function agentTools(lang: Lang): AgentTool[] {
  return [
    tool({
      name: "list_calculators",
      description: "List every LoanPilot calculator and reference page for El Salvador, with its address and what it works out. Use it to find the page for a calculation that has no tool of its own: employment settlement and severance, year-end bonus (aguinaldo), overtime, credit card payoff and the annual income tax return.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      run: () => ({
        calculators: TOOL_PAGES.map((page) => ({
          name: PAGE_LABELS[lang][page],
          url: absoluteUrl(lang, page),
          description: PAGE_META[lang][page].description,
        })),
        otherPages: PAGES.filter((page) => !(TOOL_PAGES as readonly Page[]).includes(page)).map((page) => ({
          name: PAGE_LABELS[lang][page],
          url: absoluteUrl(lang, page),
          description: PAGE_META[lang][page].description,
        })),
        notice: NOTICE[lang],
      }),
    }),
    tool({
      name: "calculate_loan_payment",
      description: "Work out the level monthly payment, total interest and total paid for a new fixed-rate loan, the way the LoanPilot loan calculator does: interest on the outstanding balance over the actual days between payments, on a 365-day year. Insurance and fees are not included. Amounts are in US dollars.",
      inputSchema: {
        type: "object",
        properties: {
          principal: { type: "number", description: "Amount borrowed, in US dollars.", exclusiveMinimum: 0 },
          annualRatePercent: { type: "number", description: "Nominal annual interest rate as a percentage, e.g. 9.5 for 9.5%.", minimum: 0, maximum: 200 },
          months: { type: "integer", description: "Number of monthly payments.", minimum: 1, maximum: MAX_MONTHS },
          firstPaymentDate: { type: "string", format: "date", description: "Date of the first payment, YYYY-MM-DD. Defaults to one month from today." },
        },
        required: ["principal", "annualRatePercent", "months"],
        additionalProperties: false,
      },
      run: (input) => {
        const principal = numberIn(input, "principal", 0.01, 1e9);
        const annualRate = numberIn(input, "annualRatePercent", 0, 200);
        const months = Math.round(numberIn(input, "months", 1, MAX_MONTHS));
        const firstPaymentDate = input.firstPaymentDate ?? isoAfterMonths(1);
        if (typeof firstPaymentDate !== "string" || !ISO_DATE.test(firstPaymentDate)
          || Number.isNaN(parseDate(firstPaymentDate).getTime())) {
          throw new Error('"firstPaymentDate" must be a date written YYYY-MM-DD');
        }
        const { rows, payment } = buildNewSchedule({
          principal, annualRate, months, firstDate: parseDate(firstPaymentDate),
          insuranceMode: "none", insuranceValue: 0,
        });
        const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);
        return explained(lang, "loans", {
          principal, annualRatePercent: annualRate, months, firstPaymentDate,
          monthlyPayment: round2(payment),
          totalInterest: round2(totalInterest),
          totalPaid: round2(principal + totalInterest),
        });
      },
    }),
    tool({
      name: "calculate_payroll_withholding",
      description: "Estimate what is deducted from one pay period of a salaried employee in El Salvador: the pension (AFP) and health (ISSS) contributions, the income tax (ISR) withheld under the official withholding table for that pay frequency, and the resulting net pay. Assumes an ordinary period with no bonus, and estimates the year from this one period. Amounts are in US dollars.",
      inputSchema: {
        type: "object",
        properties: {
          grossPay: { type: "number", description: "Gross pay for the period, in US dollars.", exclusiveMinimum: 0 },
          payFrequency: { type: "string", enum: [...FREQUENCIES], description: "How often the employee is paid. Fortnightly means twice a month (quincenal). Defaults to monthly." },
        },
        required: ["grossPay"],
        additionalProperties: false,
      },
      run: (input) => {
        const gross = numberIn(input, "grossPay", 0.01, 1e7);
        const frequency = input.payFrequency ?? "monthly";
        const known = FREQUENCIES.find((item) => item === frequency);
        if (known === undefined) {
          throw new Error(`"payFrequency" must be one of ${FREQUENCIES.join(", ")}`);
        }
        const result = calculatePayrollWithholding({ gross, frequency: known });
        return explained(lang, "withholding", {
          grossPay: result.gross, payFrequency: known,
          pensionAfp: result.afp, healthIsss: result.isss,
          fixedDeductionApplied: result.fixedDeduction,
          taxablePay: result.taxable,
          incomeTaxWithheld: result.isr, withholdingBand: result.band,
          netPay: result.net,
        });
      },
    }),
  ];
}

type ModelContext = { registerTool?: (tool: Omit<AgentTool, "run">) => unknown };

/**
 * Hands the tools to the browser, where it has somewhere to put them.
 *
 * The API is experimental and absent from most browsers, so its absence is the
 * normal case and not an error. A registration that throws — a name already
 * taken, a shape a later draft of the API rejects — is swallowed for the same
 * reason: nothing a reader sees depends on this, and a calculator that broke
 * because an optional courtesy to agents failed would be a poor trade.
 */
export function registerAgentTools(lang: Lang) {
  const context = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
  if (typeof context?.registerTool !== "function") return;
  for (const { run: _run, ...definition } of agentTools(lang)) {
    try {
      context.registerTool(definition);
    } catch {
      // See above: optional, and never the reader's problem.
    }
  }
}
