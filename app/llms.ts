// Extensions written out: the test suite imports this module through Node's
// type stripping, which resolves specifiers literally. See tsconfig.json.
import { FAQ } from "./faq.ts";
import {
  absoluteUrl, LANGS, PAGE_LABELS, PAGE_META, PAGES, SITE_ORIGIN, TOOL_PAGES,
  type Lang, type Page,
} from "./routes.ts";
import { OFFICIAL } from "./sources.ts";

/**
 * The site as plain text, for a reader that is a program.
 *
 * An agent that fetches the home page gets some 100 kB of markup to find a
 * dozen links and fourteen answers. These two documents are the same content
 * without the wrapping: `/llms.txt` is the index of the whole site, and
 * `index.md` is the home page itself, which the server hands over in place of
 * the HTML when the request says `Accept: text/markdown` (see `.htaccess`).
 *
 * Nothing is written here. Every line is composed from the tables the pages
 * render — the route table, the page metadata, the FAQ — for the reason
 * `seo.ts` gives for the structured data: a second, hand-kept description of
 * the site is one that names seven calculators the week the eighth ships. The
 * build tests hold both files to the route table.
 */

const REPOSITORY = "https://github.com/MarlonCoreas/LoanPilot";

const copy = {
  es: {
    summary: "Calculadoras gratuitas y de código abierto para El Salvador: préstamos, tarjeta de crédito, finiquito, aguinaldo, horas extras, retenciones salariales y renta anual. Cada cálculo ocurre en el navegador, sin cuentas ni rastreo, y cita la norma oficial que aplica.",
    notes: [
      "Las cifras son estimaciones educativas; no sustituyen asesoría financiera, contable o legal.",
      "Las calculadoras se ejecutan en el navegador y necesitan JavaScript: no hay API ni servidor que calcule.",
      "Cada página existe en español y en inglés, con la misma información.",
    ],
    tools: "Calculadoras", reference: "Referencia", project: "Proyecto", faq: "Preguntas frecuentes",
    source: "Código fuente", sourceText: "repositorio público, con las fórmulas y las reglas que aplica cada calculadora",
    report: "Reportar una diferencia de cálculo", reportText: "plantilla de issue; no pide datos personales",
    other: "English version",
  },
  en: {
    summary: "Free, open-source calculators for El Salvador: loans, credit cards, employment settlements, the year-end bonus, overtime, payroll withholding and the annual income tax return. Every calculation runs in the browser, with no accounts and no tracking, and cites the official rule it applies.",
    notes: [
      "The figures are educational estimates; they are not a substitute for financial, accounting or legal advice.",
      "The calculators run in the browser and need JavaScript: there is no API and no server doing the arithmetic.",
      "Every page exists in Spanish and in English, with the same information.",
    ],
    tools: "Calculators", reference: "Reference", project: "Project", faq: "Frequently asked questions",
    source: "Source code", sourceText: "public repository, with the formulas and the rules each calculator applies",
    report: "Report a calculation difference", reportText: "issue template; asks for no personal data",
    other: "Versión en español",
  },
} as const;

function pageLine(lang: Lang, page: Page) {
  return `- [${PAGE_LABELS[lang][page]}](${absoluteUrl(lang, page)}): ${PAGE_META[lang][page].description}`;
}

function projectLines(lang: Lang) {
  const t = copy[lang];
  return [
    `- [${t.source}](${REPOSITORY}): ${t.sourceText}`,
    `- [${t.report}](${OFFICIAL.issues}): ${t.reportText}`,
  ];
}

/** Every page that is not the home or a calculator: today, the disputed rules. */
const REFERENCE_PAGES = PAGES.filter(
  (page) => page !== "home" && !(TOOL_PAGES as readonly Page[]).includes(page));

/** `/llms.txt`: the whole site, both languages, one link per page. */
export function llmsTxt() {
  const es = copy.es;
  const sections = LANGS.flatMap((lang) => {
    const t = copy[lang];
    const tag = lang === "es" ? "español" : "English";
    return [
      `## ${t.tools} (${tag})`, "",
      ...TOOL_PAGES.map((page) => pageLine(lang, page)), "",
      `## ${t.reference} (${tag})`, "",
      pageLine(lang, "home"),
      ...REFERENCE_PAGES.map((page) => pageLine(lang, page)), "",
    ];
  });
  return [
    "# LoanPilot", "",
    `> ${es.summary}`, "",
    ...es.notes.map((note) => `- ${note}`), "",
    ...sections,
    `## ${es.project}`, "",
    ...projectLines("es"), "",
  ].join("\n");
}

/** The home page of a language as Markdown: the same directory and answers. */
export function homeMarkdown(lang: Lang) {
  const t = copy[lang];
  const other = LANGS.find((item) => item !== lang)!;
  const title = PAGE_META[lang].home.title.split(" | ")[0];
  return [
    `# LoanPilot: ${title}`, "",
    `> ${t.summary}`, "",
    ...t.notes.map((note) => `- ${note}`), "",
    `## ${t.tools}`, "",
    ...TOOL_PAGES.map((page) => pageLine(lang, page)), "",
    `## ${t.reference}`, "",
    ...REFERENCE_PAGES.map((page) => pageLine(lang, page)),
    `- [${t.other}](${absoluteUrl(other, "home")})`,
    `- [llms.txt](${SITE_ORIGIN}/llms.txt)`, "",
    `## ${t.faq}`, "",
    ...FAQ[lang].flatMap(({ question, answer }) => [`### ${question}`, "", answer, ""]),
    `## ${t.project}`, "",
    ...projectLines(lang), "",
  ].join("\n");
}
