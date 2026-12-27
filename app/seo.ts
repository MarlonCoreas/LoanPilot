import { FAQ } from "./faq";
import {
  absoluteUrl, ogImagePath, PAGE_LABELS, PAGE_META, SITE_ORIGIN, TOOL_PAGES,
  type Lang, type Page, type ToolPage,
} from "./routes";
import { reviewedFor } from "./rules";

/**
 * Structured data (JSON-LD) for a page, injected at build time by the
 * prerender script.
 *
 * Search engines have no other way to learn that these pages are free
 * calculators rather than articles, that the two language versions are one
 * work, or that the home page answers the questions people actually type. The
 * facts asserted here are generated from the same tables the pages render, so
 * the markup cannot claim something the page does not show.
 */

const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const REPOSITORY = "https://github.com/MarlonCoreas/LoanPilot";

type Json = Record<string, unknown>;

/** "Calculadora de finiquito | LoanPilot" -> "Calculadora de finiquito". */
function appName(title: string) {
  const [name] = title.split(" | ");
  return name;
}

function organization(): Json {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "LoanPilot",
    url: `${SITE_ORIGIN}/`,
    // A dedicated high-resolution raster logo is the most interoperable form
    // for consumers of Organization metadata. The browser/search favicon is
    // declared separately in the document head.
    logo: `${SITE_ORIGIN}/logo-512.png`,
    sameAs: [REPOSITORY],
  };
}

function website(lang: Lang): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_ORIGIN}/`,
    name: "LoanPilot",
    inLanguage: lang,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function breadcrumbs(lang: Lang, page: Page): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: PAGE_LABELS[lang].home, item: absoluteUrl(lang, "home") },
      { "@type": "ListItem", position: 2, name: PAGE_LABELS[lang][page], item: absoluteUrl(lang, page) },
    ],
  };
}

function calculator(lang: Lang, page: ToolPage): Json {
  const meta = PAGE_META[lang][page];
  const url = absoluteUrl(lang, page);
  const dateModified = reviewedFor(page);
  return {
    "@type": "WebApplication",
    "@id": `${url}#calculator`,
    name: appName(meta.title),
    description: meta.description,
    url,
    inLanguage: lang,
    // Free, offline-capable and account-less: the three claims the interface
    // makes to the reader, stated here in the vocabulary a crawler reads.
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    image: `${SITE_ORIGIN}${ogImagePath(lang, page)}`,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    // The date the oldest rule this page applies was last verified. The loan
    // calculator applies none — its arithmetic does not depend on rules that
    // change — so `reviewedFor` returns nothing and it claims no date, without
    // needing to be named as an exception here.
    ...(dateModified === undefined ? {} : { dateModified }),
    countriesSupported: "SV",
  };
}

function faqPage(lang: Lang): Json {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(lang, "home")}#faq`,
    mainEntity: FAQ[lang].map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/**
 * The disputed-rules page, which is not a calculator and must not claim to be.
 *
 * Every other page here is a `WebApplication` with an offer and a price of
 * zero, because that is what it is: a thing a reader operates. This one takes
 * no input and returns no figure — it is a reference document about the rules
 * the calculators apply — and describing it with the calculator vocabulary
 * would be the same category error on the crawler's side that putting it in the
 * tool nav would be on the reader's.
 */
function reference(lang: Lang, page: Page): Json {
  const meta = PAGE_META[lang][page];
  const url = absoluteUrl(lang, page);
  const dateModified = reviewedFor(page);
  return {
    "@type": "WebPage",
    "@id": `${url}#page`,
    name: appName(meta.title),
    description: meta.description,
    url,
    inLanguage: lang,
    image: `${SITE_ORIGIN}${ogImagePath(lang, page)}`,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(dateModified === undefined ? {} : { dateModified }),
  };
}

export function structuredData(lang: Lang, page: Page) {
  // A page is a calculator only if the route table says it is one. Everything
  // else that is not the home — the disputed rules, and the pages about the
  // site itself — is a document.
  const isTool = (item: Page): item is ToolPage => (TOOL_PAGES as readonly Page[]).includes(item);
  const graph = page === "home"
    ? [organization(), website(lang), faqPage(lang)]
    : isTool(page)
      ? [organization(), website(lang), calculator(lang, page), breadcrumbs(lang, page)]
      : [organization(), website(lang), reference(lang, page), breadcrumbs(lang, page)];
  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * The `<script type="application/ld+json">` body for a page. A literal `<` in
 * the data would close the script element early, so it is escaped: JSON parsers
 * read `<` as the same character, and the HTML parser never sees a tag.
 */
export function structuredDataScript(lang: Lang, page: Page) {
  const json = JSON.stringify(structuredData(lang, page)).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}
