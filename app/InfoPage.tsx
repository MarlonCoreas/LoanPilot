import { PAGE_LABELS, ROUTES, type InfoPage as InfoPageId, type Lang } from "./routes";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { OFFICIAL } from "./sources";
import UtilityHero from "./UtilityHero";

/**
 * The three pages about the site itself: who makes it, how to reach them, and
 * on what terms the figures are offered.
 *
 * NOTHING HERE IS NEW INFORMATION. Each sentence restates something the
 * project already commits to somewhere a reader would not look — the scope in
 * CONTRIBUTING.md, the reporting channels in SECURITY.md and the issue
 * templates, the licence, the one-line disclaimer in the footer, the privacy
 * constraint `share.ts` is built around. They are gathered here because the
 * question "who is behind this number about my salary?" deserves an address of
 * its own, and because a program reading on somebody's behalf looks for exactly
 * these three pages before it trusts a site.
 *
 * WHAT IS DELIBERATELY ABSENT: a telephone number, a postal address and an
 * e-mail address. The project has none to publish — it is one person's
 * independent work, reached through its repository — and inventing a contact
 * detail so that a checklist passes would be the kind of claim the rest of the
 * site exists to avoid.
 */

const GITHUB = "https://github.com/MarlonCoreas/LoanPilot";
const LINKS = {
  repository: GITHUB,
  license: `${GITHUB}/blob/main/LICENSE`,
  // The templates by their file names in .github/ISSUE_TEMPLATE/.
  calculation: `${GITHUB}/issues/new?template=calculo-incorrecto.yml`,
  suggestion: `${GITHUB}/issues/new?template=sugerencia.yml`,
  security: `${GITHUB}/security/advisories/new`,
  maintainer: "https://marloncoreas.com",
} as const;

type Section = { eyebrow: string; title: string; body: readonly string[] };
type LinkItem = { label: string; href: string; internal?: boolean };
type PageCopy = {
  heroTitle: string; heroAccent: string; heroLead: string;
  sections: readonly Section[];
  linksTitle: string;
  links: (lang: Lang) => LinkItem[];
};

const copy: Record<Lang, Record<InfoPageId, PageCopy>> = {
  es: {
    about: {
      heroTitle: "Acerca de LoanPilot", heroAccent: "Quién hace las cuentas.",
      heroLead: "Un proyecto independiente y de código abierto que explica cifras de préstamos, salarios e impuestos de El Salvador, con la regla que aplica a la vista.",
      sections: [
        {
          eyebrow: "QUÉ ES", title: "Calculadoras gratuitas, una por página",
          body: [
            "LoanPilot reúne calculadoras de préstamos, tarjeta de crédito, finiquito e indemnización, aguinaldo, horas extras, retenciones salariales y renta anual para El Salvador. Son gratuitas, no piden registro y funcionan en español y en inglés.",
            "El objetivo es que alguien entienda una cifra antes de firmar o de aceptar un cálculo ajeno. No es un comparador comercial, no capta clientes para nadie y no intermedia créditos.",
          ],
        },
        {
          eyebrow: "QUIÉN", title: "Un proyecto independiente",
          body: [
            "Lo desarrolla y mantiene Marlon Coreas en su tiempo libre. No pertenece a ningún banco, empleador ni institución pública, y no tiene relación con las entidades cuyos documentos cita: la Superintendencia del Sistema Financiero, el Ministerio de Trabajo y Previsión Social y el Ministerio de Hacienda aparecen como fuentes, no como respaldo.",
          ],
        },
        {
          eyebrow: "CÓMO SE VERIFICA", title: "Cifras que se pueden auditar",
          body: [
            "Cada resultado enlaza al artículo, decreto o tabla oficial de la que sale, y las páginas que aplican normativa indican el día en que esas reglas se leyeron de nuevo contra el texto vigente. Donde la ley admite más de una lectura, o no fija el dato, el sitio lo dice y nombra la lectura que aplica.",
            "El código es público y se distribuye bajo la licencia MIT: cualquiera puede revisar las fórmulas, reproducir un cálculo o reportar una diferencia.",
          ],
        },
        {
          eyebrow: "PRIVACIDAD", title: "Sin servidor que calcule",
          body: [
            "No hay cuentas, analítica ni rastreo. Los cálculos ocurren dentro del navegador y ninguna cifra que escribas viaja a un servidor.",
          ],
        },
      ],
      linksTitle: "Para seguir",
      links: (lang) => [
        { label: PAGE_LABELS[lang].disputed, href: ROUTES[lang].disputed, internal: true },
        { label: PAGE_LABELS[lang].contact, href: ROUTES[lang].contact, internal: true },
        { label: PAGE_LABELS[lang].legal, href: ROUTES[lang].legal, internal: true },
        { label: "Código fuente en GitHub", href: LINKS.repository },
        { label: "Sitio del autor · marloncoreas.com", href: LINKS.maintainer },
      ],
    },
    contact: {
      heroTitle: "Contacto", heroAccent: "Avísanos si una cifra no cuadra.",
      heroLead: "El proyecto se atiende a través de su repositorio público. No hay teléfono ni oficina, y no hace falta dar ningún dato personal para escribir.",
      sections: [
        {
          eyebrow: "LO MÁS ÚTIL", title: "Un cálculo que no coincide",
          body: [
            "Si un resultado difiere de tu contrato, tu boleta de pago o una constancia oficial, ese es el aviso que más ayuda: una calculadora solo sirve si sus números resisten la comparación con un documento real.",
            "La plantilla «Un cálculo no coincide» pide las cifras mínimas para reproducir el caso. No necesita tu nombre, el número de cuenta ni el nombre de la institución o del empleador.",
          ],
        },
        {
          eyebrow: "MEJORAS", title: "Sugerencias y redacción",
          body: [
            "Las propuestas de funciones, cambios de interfaz o mejoras de texto van por la plantilla de sugerencias. Si una etiqueta te resultó confusa o tuviste que releer una explicación, eso también cuenta como un fallo del sitio.",
          ],
        },
        {
          eyebrow: "SEGURIDAD", title: "Vulnerabilidades, en privado",
          body: [
            "Un problema de seguridad no debe abrirse como issue público. Usa el aviso privado de GitHub, que llega solo a quien mantiene el proyecto.",
          ],
        },
        {
          eyebrow: "QUÉ ESPERAR", title: "Tiempos de respuesta",
          body: [
            "El proyecto se mantiene en tiempo libre y no hay un compromiso formal de plazos. Un fallo que afecte a quien usa el sitio tiene prioridad sobre el resto del trabajo.",
            "Por este medio no se da asesoría sobre casos personales: para eso hace falta un contador, un abogado o la institución que corresponda.",
          ],
        },
      ],
      linksTitle: "Canales",
      links: () => [
        { label: "Reportar una diferencia de cálculo", href: LINKS.calculation },
        { label: "Proponer una mejora", href: LINKS.suggestion },
        { label: "Reportar una vulnerabilidad en privado", href: LINKS.security },
        { label: "Sitio del autor · marloncoreas.com", href: LINKS.maintainer },
      ],
    },
    legal: {
      heroTitle: "Aviso legal y privacidad", heroAccent: "Las condiciones, sin letra pequeña.",
      heroLead: "Qué son las cifras de este sitio, qué no son, y qué ocurre con lo que escribes en él.",
      sections: [
        {
          eyebrow: "NATURALEZA", title: "Estimaciones educativas",
          body: [
            "Los resultados de LoanPilot son estimaciones con fines educativos. No sustituyen asesoría financiera, contable o legal, ni la liquidación, la constancia o la declaración que emita un banco, un empleador o una institución pública.",
            "Cuando una cifra del sitio y un documento oficial no coincidan, prevalece el documento oficial. Antes de firmar, reclamar o declarar, contrasta el resultado con la fuente que cada página enlaza o con un profesional.",
          ],
        },
        {
          eyebrow: "GARANTÍA", title: "Sin garantía",
          body: [
            "El sitio y su código se ofrecen tal cual, sin garantía de ningún tipo, en los términos de la licencia MIT bajo la que se distribuyen. Las reglas se revisan contra los textos oficiales y cada página dice cuándo, pero la normativa cambia y un cálculo puede contener errores.",
            "Algunas reglas admiten más de una lectura o no están fijadas por ningún texto; el sitio aplica una y lo declara en la página de reglas en disputa.",
          ],
        },
        {
          eyebrow: "INDEPENDENCIA", title: "Sin afiliación",
          body: [
            "LoanPilot es un proyecto independiente. No está afiliado a ninguna entidad financiera ni institución del Estado, no ofrece ni intermedia productos de crédito y no recibe pago por mostrar ningún resultado. Los enlaces a documentos oficiales llevan a sitios de terceros que el proyecto no administra.",
          ],
        },
        {
          eyebrow: "PRIVACIDAD", title: "Tus datos no salen de tu dispositivo",
          body: [
            "El sitio no tiene cuentas de usuario, no usa cookies ni analítica y no hace peticiones de red con lo que escribes: los cálculos y los archivos que descargas se generan dentro del navegador.",
            "Los enlaces para compartir un cálculo llevan las cifras en el fragmento de la dirección (lo que sigue al «#»), que el navegador no envía al servidor. Aun así contienen las cifras que escribiste: compártelos con el mismo cuidado que el dato original.",
            "Como cualquier sitio web, el servidor que lo aloja puede registrar datos técnicos de cada visita, como la dirección IP y la página solicitada. Esa configuración depende del proveedor de alojamiento y no forma parte del proyecto.",
          ],
        },
      ],
      linksTitle: "Documentos",
      links: (lang) => [
        { label: "Licencia MIT", href: LINKS.license },
        { label: PAGE_LABELS[lang].disputed, href: ROUTES[lang].disputed, internal: true },
        { label: PAGE_LABELS[lang].contact, href: ROUTES[lang].contact, internal: true },
        { label: "Reportar una diferencia de cálculo", href: OFFICIAL.issues },
      ],
    },
  },
  en: {
    about: {
      heroTitle: "About LoanPilot", heroAccent: "Who is doing the arithmetic.",
      heroLead: "An independent, open-source project that explains loan, pay and tax figures for El Salvador, with the rule it applies in view.",
      sections: [
        {
          eyebrow: "WHAT IT IS", title: "Free calculators, one per page",
          body: [
            "LoanPilot brings together calculators for loans, credit cards, employment settlements and severance, the year-end bonus, overtime, payroll withholding and the annual income tax return in El Salvador. They are free, ask for no signup and work in Spanish and in English.",
            "The aim is for somebody to understand a figure before signing, or before accepting someone else's calculation. It is not a commercial comparison site, it collects leads for nobody and it brokers no credit.",
          ],
        },
        {
          eyebrow: "WHO", title: "An independent project",
          body: [
            "It is built and maintained by Marlon Coreas in his spare time. It belongs to no bank, employer or public institution, and has no relationship with the bodies whose documents it cites: the Superintendencia del Sistema Financiero, the Ministerio de Trabajo y Previsión Social and the Ministerio de Hacienda appear as sources, not as endorsement.",
          ],
        },
        {
          eyebrow: "HOW IT IS CHECKED", title: "Figures that can be audited",
          body: [
            "Every result links to the article, decree or official table behind it, and the pages that apply statutory rules state the day those rules were last read back against the text in force. Where the law allows more than one reading, or fixes no figure at all, the site says so and names the reading it applies.",
            "The code is public and distributed under the MIT licence: anyone can review the formulas, reproduce a calculation or report a difference.",
          ],
        },
        {
          eyebrow: "PRIVACY", title: "No server doing the sums",
          body: [
            "There are no accounts, no analytics and no tracking. The calculations run inside the browser and no figure you type travels to a server.",
          ],
        },
      ],
      linksTitle: "Read on",
      links: (lang) => [
        { label: PAGE_LABELS[lang].disputed, href: ROUTES[lang].disputed, internal: true },
        { label: PAGE_LABELS[lang].contact, href: ROUTES[lang].contact, internal: true },
        { label: PAGE_LABELS[lang].legal, href: ROUTES[lang].legal, internal: true },
        { label: "Source code on GitHub", href: LINKS.repository },
        { label: "The author's site · marloncoreas.com", href: LINKS.maintainer },
      ],
    },
    contact: {
      heroTitle: "Contact", heroAccent: "Tell us when a figure is off.",
      heroLead: "The project is run through its public repository. There is no telephone line or office, and writing in requires no personal data.",
      sections: [
        {
          eyebrow: "THE MOST USEFUL REPORT", title: "A calculation that does not match",
          body: [
            "If a result differs from your contract, your payslip or an official statement, that is the report that helps most: a calculator is only worth anything if its numbers survive comparison with a real document.",
            "The “Un cálculo no coincide” template, which is in Spanish, asks for the minimum figures needed to reproduce the case. It does not need your name, an account number or the name of the institution or employer.",
          ],
        },
        {
          eyebrow: "IMPROVEMENTS", title: "Suggestions and wording",
          body: [
            "Proposals for features, interface changes or clearer text go through the suggestion template. If a label confused you, or you had to read an explanation twice, that counts as a fault in the site too.",
          ],
        },
        {
          eyebrow: "SECURITY", title: "Vulnerabilities, in private",
          body: [
            "A security problem should not be opened as a public issue. Use GitHub's private advisory, which reaches only the maintainer.",
          ],
        },
        {
          eyebrow: "WHAT TO EXPECT", title: "Response times",
          body: [
            "The project is maintained in spare time and makes no formal commitment on deadlines. A fault that affects people using the site takes priority over all other work.",
            "No advice on personal cases is given through these channels: that takes an accountant, a lawyer or the institution concerned.",
          ],
        },
      ],
      linksTitle: "Channels",
      links: () => [
        { label: "Report a calculation difference", href: LINKS.calculation },
        { label: "Suggest an improvement", href: LINKS.suggestion },
        { label: "Report a vulnerability privately", href: LINKS.security },
        { label: "The author's site · marloncoreas.com", href: LINKS.maintainer },
      ],
    },
    legal: {
      heroTitle: "Legal notice and privacy", heroAccent: "The terms, with no small print.",
      heroLead: "What the figures on this site are, what they are not, and what happens to what you type into it.",
      sections: [
        {
          eyebrow: "NATURE", title: "Educational estimates",
          body: [
            "The results LoanPilot gives are estimates for educational purposes. They are not a substitute for financial, accounting or legal advice, nor for the settlement, statement or return issued by a bank, an employer or a public institution.",
            "Where a figure on the site and an official document disagree, the official document prevails. Before signing, claiming or filing, check the result against the source each page links to, or with a professional.",
          ],
        },
        {
          eyebrow: "WARRANTY", title: "No warranty",
          body: [
            "The site and its code are provided as they are, without warranty of any kind, under the terms of the MIT licence they are distributed under. The rules are checked against the official texts and every page says when, but the law changes and a calculation can contain errors.",
            "Some rules allow more than one reading, or are fixed by no text at all; the site applies one and declares it on the disputed-rules page.",
          ],
        },
        {
          eyebrow: "INDEPENDENCE", title: "No affiliation",
          body: [
            "LoanPilot is an independent project. It is affiliated with no financial institution and no body of the State, it neither offers nor brokers credit products, and it is paid for showing no result. Links to official documents lead to third-party sites the project does not run.",
          ],
        },
        {
          eyebrow: "PRIVACY", title: "Your data stays on your device",
          body: [
            "The site has no user accounts, uses no cookies or analytics, and makes no network request with what you type: the calculations and the files you download are produced inside the browser.",
            "The links for sharing a calculation carry the figures in the fragment of the address (the part after the “#”), which the browser does not send to the server. They still contain the figures you typed: share them with the care the original data deserves.",
            "Like any website, the server that hosts it may record technical data about each visit, such as the IP address and the page requested. That configuration belongs to the hosting provider and is not part of the project.",
          ],
        },
      ],
      linksTitle: "Documents",
      links: (lang) => [
        { label: "MIT licence", href: LINKS.license },
        { label: PAGE_LABELS[lang].disputed, href: ROUTES[lang].disputed, internal: true },
        { label: PAGE_LABELS[lang].contact, href: ROUTES[lang].contact, internal: true },
        { label: "Report a calculation difference", href: OFFICIAL.issues },
      ],
    },
  },
};

export default function InfoPage({ lang, page }: { lang: Lang; page: InfoPageId }) {
  const t = copy[lang][page];
  return <main className="legal-page info-page">
    <SiteHeader lang={lang} page={page} />
    <UtilityHero title={t.heroTitle} accent={t.heroAccent} lead={t.heroLead} />
    <section className="statutory-tools standalone-tools">
      {t.sections.map((section, index) => <div className="dispute-intro" key={section.title}>
        <div className="section-title"><span>0{index + 1}</span><div><h2>{section.title}</h2><p>{section.eyebrow}</p></div></div>
        {section.body.map((paragraph) => <p className="dispute-lead" key={paragraph}>{paragraph}</p>)}
      </div>)}
      <div className="source-panel">
        <h2>{t.linksTitle}</h2>
        <div className="source-links">
          {t.links(lang).map(({ label, href, internal }, index) => internal
            ? <a href={href} key={href}><b>0{index + 1}</b>{label}<span>→</span></a>
            : <a href={href} key={href} target="_blank" rel="noreferrer"><b>0{index + 1}</b>{label}<span>↗</span></a>)}
        </div>
      </div>
    </section>
    <SiteFooter lang={lang} />
  </main>;
}
