import assert from "node:assert/strict";
import test from "node:test";

import { buildNewSchedule, parseDate } from "../app/loan.ts";
import { absoluteUrl, LANGS, PAGES, TOOL_PAGES } from "../app/routes.ts";
import { calculatePayrollWithholding } from "../app/statutory.ts";
import { agentTools, registerAgentTools } from "../app/webmcp.ts";

const byName = (lang, name) => agentTools(lang).find((tool) => tool.name === name);

test("every agent tool is complete enough for a browser to accept", () => {
  for (const lang of LANGS) {
    const tools = agentTools(lang);
    assert.deepEqual([...new Set(tools.map((tool) => tool.name))], tools.map((tool) => tool.name));
    for (const tool of tools) {
      assert.match(tool.name, /^[a-z][a-z_]+$/);
      assert.ok(tool.description.length > 40, tool.name);
      assert.equal(tool.inputSchema.type, "object", tool.name);
      assert.equal(typeof tool.execute, "function", tool.name);
      // Nothing here changes anything, anywhere: they are calculations.
      assert.equal(tool.annotations.readOnlyHint, true, tool.name);
    }
  }
});

test("the directory tool names every page the site has", () => {
  for (const lang of LANGS) {
    const { calculators, otherPages } = byName(lang, "list_calculators").run({});
    assert.deepEqual(calculators.map((item) => item.url), TOOL_PAGES.map((page) => absoluteUrl(lang, page)));
    assert.deepEqual(
      [...calculators, ...otherPages].map((item) => item.url).sort(),
      PAGES.map((page) => absoluteUrl(lang, page)).sort(),
    );
  }
});

test("the loan tool answers what the loan engine answers", () => {
  const input = { principal: 10_000, annualRatePercent: 9.5, months: 36, firstPaymentDate: "2030-02-15" };
  const result = byName("es", "calculate_loan_payment").run(input);
  const { rows, payment } = buildNewSchedule({
    principal: 10_000, annualRate: 9.5, months: 36, firstDate: parseDate("2030-02-15"),
    insuranceMode: "none", insuranceValue: 0,
  });
  assert.equal(result.monthlyPayment, Math.round(payment * 100) / 100);
  assert.equal(result.totalInterest, Math.round(rows.reduce((sum, row) => sum + row.interest, 0) * 100) / 100);
  assert.equal(result.explainedAt, absoluteUrl("es", "loans"));
  // Interest on a balance is arithmetic, not statute: no review date to claim.
  assert.equal(result.rulesLastVerified, undefined);
  assert.match(result.notice, /Estimación educativa/);
});

test("the withholding tool answers what the withholding engine answers", () => {
  for (const frequency of ["monthly", "fortnightly", "weekly"]) {
    const result = byName("en", "calculate_payroll_withholding").run({ grossPay: 1200, payFrequency: frequency });
    const engine = calculatePayrollWithholding({ gross: 1200, frequency });
    assert.equal(result.pensionAfp, engine.afp, frequency);
    assert.equal(result.healthIsss, engine.isss, frequency);
    assert.equal(result.incomeTaxWithheld, engine.isr, frequency);
    assert.equal(result.netPay, engine.net, frequency);
    assert.match(result.rulesLastVerified, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(result.explainedAt, absoluteUrl("en", "withholding"));
  }
  const monthly = byName("en", "calculate_payroll_withholding").run({ grossPay: 1200 });
  assert.equal(monthly.payFrequency, "monthly");
});

test("a tool refuses an input it cannot price rather than guessing", () => {
  const loan = byName("es", "calculate_loan_payment");
  assert.throws(() => loan.run({ principal: -1, annualRatePercent: 9, months: 12 }), /principal/);
  assert.throws(() => loan.run({ principal: 1000, annualRatePercent: 9 }), /months/);
  assert.throws(() => loan.run({ principal: 1000, annualRatePercent: 9, months: 12, firstPaymentDate: "mañana" }), /firstPaymentDate/);
  const pay = byName("es", "calculate_payroll_withholding");
  assert.throws(() => pay.run({ grossPay: "1200" }), /grossPay/);
  assert.throws(() => pay.run({ grossPay: 1200, payFrequency: "daily" }), /payFrequency/);
});

test("registration is skipped without WebMCP and survives a browser that objects", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const withNavigator = (value, run) => {
    Object.defineProperty(globalThis, "navigator", { value, configurable: true });
    try { run(); } finally {
      if (original) Object.defineProperty(globalThis, "navigator", original);
      else delete globalThis.navigator;
    }
  };

  withNavigator({}, () => assert.doesNotThrow(() => registerAgentTools("es")));

  const registered = [];
  withNavigator({ modelContext: { registerTool: (tool) => registered.push(tool) } },
    () => registerAgentTools("es"));
  assert.deepEqual(registered.map((tool) => tool.name), agentTools("es").map((tool) => tool.name));
  const [{ content }] = [registered[2].execute({ grossPay: 1000 })];
  assert.equal(JSON.parse(content[0].text).netPay, calculatePayrollWithholding({ gross: 1000, frequency: "monthly" }).net);

  withNavigator({ modelContext: { registerTool: () => { throw new Error("duplicate"); } } },
    () => assert.doesNotThrow(() => registerAgentTools("en")));
});
