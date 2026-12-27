// Extensions written out: the test suite imports this module through Node's
// type stripping, which resolves specifiers literally. See tsconfig.json.
import type { RuleId } from "./rules.ts";

/**
 * OBSERVED EVIDENCE: what somebody saw an institution do, and the file that
 * proves they saw it.
 *
 * Every other value in this project cites a document anybody can open. A reader
 * who doubts the withholding tables opens D.E. 10/2025; one who doubts the
 * severance formula opens article 58. The registry's `source` field is a URL
 * for exactly that reason, and `tests/rules.test.mjs` refuses a rule without
 * one.
 *
 * A handful of values cannot work that way, because no document carries them.
 * The accrual cycle of the year-end bonus is the largest: articles 196-202 fix
 * the qualifying date and the payment window and never say what period the
 * proportion runs over, so the figure comes from what the ministry's calculator
 * prints on its own output. That is real evidence — better than a reading, and
 * the reason this site now agrees with the MTPS to the cent — but until this
 * file existed its only record was a commit message describing a browser
 * session on a particular afternoon. The rule that moves every proportional
 * bonus on the site was the one thing here nobody outside could audit.
 *
 * So the sessions are recorded: the exact inputs, the figures the service
 * printed, and a capture of the screen it printed them on, committed beside the
 * code. A reader who doubts the cycle can now do three things instead of one —
 * read the case, look at the capture, or retype the inputs and see for
 * themselves — and the third is the one that matters, because it is the only
 * kind of evidence that stays true after the site it came from changes.
 *
 * WHAT THIS IS NOT. It is not a source in the registry's sense and does not
 * replace one. `aguinaldoCycleStart` stays UNSOURCED: a practice is not a text,
 * and if a decree ever fixes the period the document governs and this bundle
 * becomes history. Evidence records what was observed; it never promotes an
 * observation into a rule.
 */

export type EvidenceCase = {
  /** Short id, used in the capture filename and in test failures. */
  id: string;
  /** What this case exists to separate from what. One sentence. */
  discriminates: string;
  input: {
    startDate: string;
    endDate: string;
    monthlySalary: number;
    /** As offered by the service's own dropdown. */
    sector: "comercio";
    termination: "despido" | "renuncia";
    /** The service's flag for the previous cycle's bonus. */
    previousBonusCollected: boolean;
  };
  /**
   * What the service printed.
   *
   * `complete` and `proportional` are transcribed from the August 2026 session
   * — they are the figures `tests/aguinaldo.test.mjs` has pinned since the
   * cycle was corrected, and they did not come from this repository.
   *
   * `cycleClosed` and `cycleRunning` are NOT yet transcriptions. The commit
   * that recorded the session quoted two of the printed periods and the rest
   * were reconstructed here from the model, which makes them a prediction and
   * not evidence. They are written down anyway, in the format the service uses,
   * precisely so that the person running the cases has something to contradict:
   * a period that comes back different is the finding this bundle exists to
   * make possible. `verified` flips to true per case as the captures land.
   */
  printed: {
    cycleClosed: string;
    cycleRunning: string;
    complete: number;
    proportional: number;
  };
  /**
   * True once a human has compared this case's `printed` block against a
   * capture. Until then the amounts are second-hand and the periods are a
   * prediction, and the bundle says so rather than implying otherwise.
   */
  verified: boolean;
  /**
   * The capture, relative to the bundle directory. `null` while the case is
   * defined but has not been run and photographed yet — visible as a gap
   * rather than as an absence.
   */
  capture: string | null;
};

export type EvidenceBundle = {
  key: string;
  /** Which rules rest on this bundle. */
  rules: RuleId[];
  /** The service, and the day it was exercised. */
  service: string;
  observedOn: string;
  /** Where the captures live, relative to the repository root. */
  directory: string;
  cases: EvidenceCase[];
};

/**
 * The six cases behind the 12 December cycle.
 *
 * Five were run through the ministry's online calculator on 20 August 2026; the
 * sixth is the settlement statement this suite has reconciled against since the
 * beginning, which prints the same cycle on its bonus line.
 *
 * The AMOUNTS are transcription: they are the figures the suite has pinned
 * since the cycle was corrected, and they did not come from this repository.
 * `tests/evidence.test.mjs` runs each input through `calculateAguinaldo` and
 * fails if the two disagree — which is the point, and would be circular if the
 * numbers came from the same place the model does.
 *
 * The PERIODS are not, yet. See `printed`: they are this project's prediction
 * of what the service will print, held to the same format so that running the
 * case either confirms them or produces a finding. The test skips them while
 * `verified` is false rather than letting the model grade its own homework.
 */
export const MTPS_AGUINALDO_CYCLE: EvidenceBundle = {
  key: "mtps-aguinaldo-2026-08",
  rules: ["aguinaldoCycleStart", "aguinaldoScaleOnExit"],
  service: "https://www.mtps.gob.sv/servicios/calculo-de-indemnizacion-en-linea/",
  observedOn: "2026-08-20",
  directory: "evidence/mtps-aguinaldo-2026-08",
  cases: [
    {
      id: "A",
      discriminates:
        "Separa las cuatro lecturas a la vez: el ciclo (12 de diciembre contra año calendario) "
        + "y si la fecha de corte topa el devengo. Las cuatro dan cifras distintas.",
      input: {
        startDate: "2024-12-20", endDate: "2025-11-30", monthlySalary: 900,
        sector: "comercio", termination: "despido", previousBonusCollected: false,
      },
      printed: {
        cycleClosed: "12/12/2023 - 11/12/2024", cycleRunning: "12/12/2024 - 30/11/2025",
        complete: 0.00, proportional: 426.58,
      },
      capture: null,
      verified: false,
    },
    {
      id: "B",
      discriminates:
        "La constancia oficial de renuncia. Su línea de aguinaldo sólo cuadra si el ciclo "
        + "abrió el 12 de diciembre: trece días, no ninguno.",
      input: {
        startDate: "2021-11-01", endDate: "2025-12-24", monthlySalary: 937.54,
        sector: "comercio", termination: "renuncia", previousBonusCollected: true,
      },
      printed: {
        cycleClosed: "12/12/2024 - 11/12/2025", cycleRunning: "12/12/2025 - 24/12/2025",
        complete: 0.00, proportional: 21.15,
      },
      capture: null,
      verified: false,
    },
    {
      id: "C",
      discriminates:
        "Los dos renglones a la vez: un ciclo cerrado sin cobrar más la fracción del que abrió "
        + "después. Es el caso que una sola cifra no podía expresar.",
      input: {
        startDate: "2020-01-01", endDate: "2026-06-30", monthlySalary: 900,
        sector: "comercio", termination: "despido", previousBonusCollected: false,
      },
      printed: {
        cycleClosed: "12/12/2024 - 11/12/2025", cycleRunning: "12/12/2025 - 30/06/2026",
        complete: 570.00, proportional: 313.89,
      },
      capture: null,
      verified: false,
    },
    {
      id: "D",
      discriminates:
        "A qué día se lee la escala para quien sale antes del corte. Dos años cumplidos el "
        + "5 de octubre y tres el 15: el ministerio paga quince días, no diecinueve.",
      input: {
        startDate: "2023-10-15", endDate: "2026-10-05", monthlySalary: 900,
        sector: "comercio", termination: "despido", previousBonusCollected: false,
      },
      printed: {
        cycleClosed: "12/12/2024 - 11/12/2025", cycleRunning: "12/12/2025 - 05/10/2026",
        complete: 450.00, proportional: 367.40,
      },
      capture: null,
      verified: false,
    },
    {
      id: "E",
      discriminates:
        "Una salida entre el cierre del ciclo y fin de año: el ciclo cerrado es el de ESE "
        + "diciembre y la fracción nueva son cuatro días. Fija el borde del 11 de diciembre.",
      input: {
        startDate: "2023-11-01", endDate: "2026-12-15", monthlySalary: 900,
        sector: "comercio", termination: "despido", previousBonusCollected: false,
      },
      printed: {
        cycleClosed: "12/12/2025 - 11/12/2026", cycleRunning: "12/12/2026 - 15/12/2026",
        complete: 570.00, proportional: 6.25,
      },
      capture: null,
      verified: false,
    },
    {
      id: "F",
      discriminates:
        "El mismo caso C con el bono anterior cobrado. Confirma que la bandera descarga el "
        + "ciclo cerrado y deja intacto el que corre, en vez de apagar los dos.",
      input: {
        startDate: "2020-01-01", endDate: "2026-06-30", monthlySalary: 900,
        sector: "comercio", termination: "despido", previousBonusCollected: true,
      },
      printed: {
        cycleClosed: "12/12/2024 - 11/12/2025", cycleRunning: "12/12/2025 - 30/06/2026",
        complete: 0.00, proportional: 313.89,
      },
      capture: null,
      verified: false,
    },
  ],
};

export const EVIDENCE: EvidenceBundle[] = [MTPS_AGUINALDO_CYCLE];

/** The bundles backing a rule, for the registry check and for the page. */
export function evidenceFor(rule: RuleId): EvidenceBundle[] {
  return EVIDENCE.filter((bundle) => bundle.rules.includes(rule));
}

/** How many of a bundle's cases still have no capture committed. */
export function pendingCaptures(bundle: EvidenceBundle): EvidenceCase[] {
  return bundle.cases.filter((item) => item.capture === null);
}
