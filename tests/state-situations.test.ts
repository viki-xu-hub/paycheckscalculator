// Run: npx tsx --test tests/state-situations.test.ts
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  NY_CSSA_INCOME_CAP,
  californiaGuidelineSupport,
  newYorkCssaBasicSupport,
  stateBonusPremium,
  supportWithholding,
} from "../app/lib/paycheckExtras";
import { calculatePaycheck, stateWithholding2026 } from "../app/lib/payroll";
import { bonusExample, dependentsExamples, situationChartData, situationChartFile, supportExamples } from "../app/lib/situationCharts";
import { SITUATION_PATHS, SITUATION_STATES, situationStateByCode, type SituationKind } from "../app/lib/stateSituations";

const near = (actual: number, expected: number, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

const KINDS: SituationKind[] = ["bonus", "dependents", "child-support"];
const NEW_PATHS = ["california", "new-york"].flatMap(slug => KINDS.map(kind => `/${slug}-paycheck-calculator-with-${kind}`));

test("the six new pages exist, are in the sitemap source and have charts", () => {
  assert.equal(NEW_PATHS.length, 6);
  for (const path of NEW_PATHS) {
    assert.ok(SITUATION_PATHS.includes(path), path);
    assert.ok(existsSync(`app${path}/page.tsx`), path);
  }
  for (const state of [situationStateByCode.CA, situationStateByCode.NY]) {
    for (const kind of KINDS) assert.ok(existsSync(`public/images/situations/${situationChartFile(state.slug, kind)}`));
  }
});

test("existing states keep the numbers they had before CA and NY were added", () => {
  assert.equal(bonusExample("IL", 5000).flat.net, 3270);
  assert.equal(bonusExample("IL", 5000).flat.statePremium, 0);
  near(bonusExample("OH", 5000).flat.stateIncomeTax, 137.5);
  assert.equal(bonusExample("FL", 5000).flat.stateIncomeTax, 0);
  assert.equal(situationChartData("IL", "child-support").kind === "child-support" && situationChartData("IL", "child-support").sub.includes("federal 60% limit"), true);
  const support = supportWithholding({ disposablePerPaycheck: 1000, orderedPerPaycheck: 900, supportsOtherFamily: false, arrearsOverTwelveWeeks: false });
  assert.equal(support.share, 0.6);
});

test("California bonus: 10.23% flat rate plus uncapped SDI", () => {
  const { flat } = bonusExample("CA", 5000);
  near(flat.stateIncomeTax, 511.5);
  near(flat.statePremium, 65);
  near(flat.net, 2941);
  near(stateBonusPremium({ state: "CA", bonus: 50000, regularAnnualWages: 200000, status: "single" }), 650);
});

test("New York bonus: 11.70% flat rate, PFL stops at the annual maximum", () => {
  const { flat } = bonusExample("NY", 5000);
  near(flat.stateIncomeTax, 585);
  near(flat.statePremium, 21.6);
  near(flat.net, 2910.9);
  near(stateBonusPremium({ state: "NY", bonus: 25000, regularAnnualWages: 75000, status: "single" }), 411.91 - 324);
  near(stateBonusPremium({ state: "NY", bonus: 25000, regularAnnualWages: 100000, status: "single" }), 0);
});

test("California allowance is a fixed credit; New York allowance removes wages", () => {
  const ca = (salary: number, allowances: number) => stateWithholding2026("CA", salary, "married", allowances).incomeTax;
  near(ca(75000, 2) - ca(75000, 3), 168.3);
  near(ca(150000, 2) - ca(150000, 3), 168.3);
  const rows = dependentsExamples("NY");
  near(rows[1].stateSaved / 26, 2.08);
  near(rows[1].netPerCheck, 2426.78);
  const noForm = calculatePaycheck({ grossAnnual: 75000, frequency: "biweekly", status: "single", state: "CA", stateAllowances: 0 });
  near(noForm.stateIncomeTax / 26, 123.86);
});

test("child support limits: California is a flat 50%, New York follows the 60% tier", () => {
  assert.equal(situationStateByCode.CA.childSupport.flatShare, 0.5);
  assert.equal(situationStateByCode.NY.childSupport.flatShare, undefined);
  const ca = supportExamples("CA")[2];
  near(ca.limit, ca.disposable * 0.5);
  near(ca.withheld, (800 * 12) / 26 + 1.5);
  const ny = supportExamples("NY")[2];
  near(ny.limit, ny.disposable * 0.6);
  near(ny.withheld, (800 * 12) / 26);
  const capped = supportWithholding({ disposablePerPaycheck: 1000, orderedPerPaycheck: 900, supportsOtherFamily: false, arrearsOverTwelveWeeks: true, flatShare: 0.5 });
  assert.equal(capped.applied, 500);
});

test("California guideline example matches Family Code 4055", () => {
  const run = (time: number) => californiaGuidelineSupport({ highNetMonthly: 5000, totalNetMonthly: 8000, highEarnerTime: time }).support;
  near(run(0), 1250);
  near(run(0.2), 1020);
  near(run(0.3), 845);
  near(run(0.5), 375);
});

test("New York CSSA example uses FICA-only income and the cap", () => {
  const one = newYorkCssaBasicSupport({ payorGross: 75000, otherGross: 50000, children: 1 });
  near(one.combined, 125000 * 0.9235);
  near(one.payorShare, 0.6);
  near(one.combinedObligation, 125000 * 0.9235 * 0.17);
  const high = newYorkCssaBasicSupport({ payorGross: 200000, otherGross: 200000, children: 2 });
  near(high.combinedObligation, NY_CSSA_INCOME_CAP * 0.25);
});

test("new pages meet title and description limits, and FAQs are unique to each page", () => {
  const seen = new Map<string, string>();
  for (const state of SITUATION_STATES) {
    for (const [kind, faqs] of [["bonus", state.bonus.faqs], ["dependents", state.dependents.faqs], ["child-support", state.childSupport.faqs]] as const) {
      for (const faq of faqs) {
        if (!["CA", "NY"].includes(state.code)) continue;
        assert.ok(!seen.has(faq.q), `${state.code} ${kind} repeats "${faq.q}" from ${seen.get(faq.q)}`);
        seen.set(faq.q, `${state.code} ${kind}`);
        assert.doesNotMatch(faq.a, /NaN|undefined/);
      }
    }
  }
  for (const state of [situationStateByCode.CA, situationStateByCode.NY]) {
    assert.ok((state.bonus.title ?? "").length <= 60, state.bonus.title);
    for (const description of [state.bonus.description, state.childSupport.description]) {
      assert.ok((description ?? "").length <= 160, description);
      assert.ok((description ?? "").length >= 120, description);
    }
  }
});

test("pillar pages link down to the new pages", () => {
  assert.match(readFileSync("app/california-paycheck-calculator/page.tsx", "utf8"), /StateSituationLinks code="CA"/);
  assert.match(readFileSync("app/new-york-paycheck-calculator/page.tsx", "utf8"), /StateSituationLinks code="NY"/);
});
