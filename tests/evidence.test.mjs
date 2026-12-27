import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { calculateAguinaldo } from "../app/aguinaldo.ts";
import { EVIDENCE, evidenceFor, pendingCaptures } from "../app/evidence.ts";
import { ALL_RULES } from "../app/rules.ts";

/**
 * The check that makes recorded evidence worth recording.
 *
 * `app/evidence.ts` transcribes what the ministry's service printed. This runs
 * the same inputs through the model and compares. The two must never be derived
 * from each other: the transcription is typed in from a screen, and if somebody
 * "fixes" a failure here by editing the transcription to match the model, the
 * bundle stops being evidence and becomes a second copy of the code.
 *
 * So the failure message says which way to fix it, and the answer is almost
 * always neither: re-run the case.
 */
test("every recorded MTPS case still reproduces to the cent", () => {
  for (const bundle of EVIDENCE) {
    assert.ok(bundle.cases.length > 0, `${bundle.key}: a bundle with no cases`);
    for (const item of bundle.cases) {
      const where = `${bundle.key}/${item.id}`;
      const bonus = calculateAguinaldo({
        startDate: item.input.startDate,
        endDate: item.input.endDate,
        monthlySalary: item.input.monthlySalary,
        alreadyPaid: item.input.previousBonusCollected,
      });
      const fix = "Do not edit the transcription to match: re-run the case in the service.";
      assert.equal(bonus.completeAmount, item.printed.complete, `${where}: AGUINALDO COMPLETO. ${fix}`);
      assert.equal(bonus.proportionalAmount, item.printed.proportional, `${where}: AGUINALDO PROPORCIONAL. ${fix}`);

      // The periods the service prints on each row, which are the actual
      // evidence for the cycle: the amounts would agree with several readings,
      // the printed dates with only one.
      // The printed periods are only evidence once somebody has read them off
      // a capture. Until `verified`, they are this project's prediction of what
      // the service will print, and comparing them to the model would be the
      // model checking itself.
      if (!item.verified) continue;
      const [closedStart, closedEnd] = item.printed.cycleClosed.split(" - ");
      const [runningStart] = item.printed.cycleRunning.split(" - ");
      const asIso = (dmy) => dmy.split("/").reverse().join("-");
      assert.equal(bonus.closedCycleStartDate, asIso(closedStart), `${where}: closed cycle opens. ${fix}`);
      assert.equal(bonus.closedCycleEndDate, asIso(closedEnd), `${where}: closed cycle ends. ${fix}`);
      assert.equal(bonus.cycleStartDate, asIso(runningStart), `${where}: running cycle opens. ${fix}`);
    }
  }
});

test("a case that claims a capture has one committed", async () => {
  // A pending case is a declared gap and does not fail: the inputs are public
  // and reproducible before anybody photographs them. A case that NAMES a file
  // is making a claim about this repository, and that claim has to hold.
  for (const bundle of EVIDENCE) {
    for (const item of bundle.cases) {
      if (item.capture === null) continue;
      const path = new URL(`../${bundle.directory}/${item.capture}`, import.meta.url);
      await access(path).catch(() => {
        assert.fail(`${bundle.key}/${item.id}: names ${item.capture} and the file is not there`);
      });
    }
  }
});

test("evidence points at rules that exist and are still unsettled", () => {
  // A bundle naming a rule that was renamed or deleted would sit here looking
  // authoritative and prove nothing.
  const ids = new Set(ALL_RULES.map((rule) => rule.id));
  for (const bundle of EVIDENCE) {
    for (const rule of bundle.rules) {
      assert.ok(ids.has(rule), `${bundle.key}: cites ${rule}, which is not a rule`);
      assert.ok(evidenceFor(rule).includes(bundle), `${bundle.key}: not reachable from ${rule}`);
    }
  }
});

test("the pending captures are visible rather than silent", () => {
  // Not an assertion about how many: an inventory, printed on every run, so a
  // bundle cannot quietly stay unphotographed for a year.
  for (const bundle of EVIDENCE) {
    const pending = pendingCaptures(bundle);
    const unverified = bundle.cases.filter((item) => !item.verified);
    if (pending.length > 0 || unverified.length > 0) {
      console.log(`  evidence: ${bundle.key} — ${pending.length}/${bundle.cases.length} sin captura`
        + ` (${pending.map((item) => item.id).join(", ") || "ninguno"}),`
        + ` ${unverified.length}/${bundle.cases.length} con períodos aún sin confirmar`
        + ` (${unverified.map((item) => item.id).join(", ") || "ninguno"})`);
    }
  }
  assert.ok(true);
});

test("a rule that names evidence names a bundle that exists, and the reverse", () => {
  // Both directions, because both failures are silent. A rule pointing at a
  // bundle that was renamed keeps looking sourced; a bundle claiming a rule
  // that never references it means the audit trail is not actually attached to
  // anything a reader of `rules.ts` would find.
  const bundles = new Map(EVIDENCE.map((bundle) => [bundle.key, bundle]));
  for (const rule of ALL_RULES) {
    for (const version of rule.versions) {
      if (!version.evidence) continue;
      const bundle = bundles.get(version.evidence);
      assert.ok(bundle, `${rule.id}: names evidence "${version.evidence}", which does not exist`);
      assert.ok(bundle.rules.includes(rule.id),
        `${rule.id}: names ${bundle.key}, which does not list it back`);
    }
  }
  for (const bundle of EVIDENCE) {
    for (const id of bundle.rules) {
      const rule = ALL_RULES.find((item) => item.id === id);
      const cites = rule?.versions.some((version) => version.evidence === bundle.key);
      assert.ok(cites, `${bundle.key}: claims to back ${id}, and no version of it points back`);
    }
  }
});

test("the checked-in protocol still matches the cases it documents", () => {
  // The sheet somebody types from. It is generated, and committed so that it
  // can be read on a phone next to the ministry's form without running
  // anything — which is exactly the arrangement that lets a generated file
  // drift from its source and send somebody to type stale inputs.
  const generated = execFileSync(
    process.execPath,
    ["--experimental-strip-types", fileURLToPath(new URL("../scripts/evidence-protocol.mjs", import.meta.url))],
    { encoding: "utf8" },
  );
  const committed = readFileSync(
    new URL("../evidence/mtps-aguinaldo-2026-08/PROTOCOLO.md", import.meta.url), "utf8");
  assert.equal(committed.trim(), generated.trim(),
    "evidence/mtps-aguinaldo-2026-08/PROTOCOLO.md está desactualizado: npm run evidence:protocol");
});
