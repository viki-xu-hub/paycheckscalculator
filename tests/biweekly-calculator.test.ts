// Run: npx tsx --test tests/biweekly-calculator.test.ts
// /biweekly-paycheck-calculator builds sentences from engine numbers. These tests fail when a
// tax-table update makes one of those sentences false, or leaves the by-state image stale.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { calculatorChartSvg } from "../scripts/generate-biweekly-calculator-chart";
import {
  CALC_DEFAULT_SALARY,
  CALC_STATE_IMAGE,
  exampleRows,
  handCalculation,
  medianRankFor,
  medianStateSummary,
  perCheck,
  retirementEffect,
  scheduleRows,
} from "../app/lib/biweeklyCalculator";
import { locations } from "../app/lib/locations";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const page = source("../app/biweekly-paycheck-calculator/page.tsx");

test("title and H1 lead with the exact keyword", () => {
  const title = page.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
  const h1 = page.match(/const H1 = "([^"]+)"/)?.[1] ?? "";
  assert.ok(title.startsWith("Biweekly Paycheck Calculator"), title);
  assert.ok(title.length <= 60, `${title.length}`);
  assert.ok(h1.startsWith("Biweekly Paycheck Calculator"), h1);
  assert.notEqual(title, h1);
});

test("the calculator opens on the same inputs as the tables", () => {
  assert.ok(page.includes("defaultSalary={CALC_DEFAULT_SALARY} defaultRetirement={0} defaultPreTax={0}"));
  assert.ok(exampleRows().some(r => r.annual === CALC_DEFAULT_SALARY), "the default salary should be a table row");
});

test("the by-state image matches the engine", () => {
  const onDisk = readFileSync(new URL(`../public${CALC_STATE_IMAGE}`, import.meta.url), "utf8").trim();
  assert.equal(onDisk, calculatorChartSvg().trim(), "rerun: npx tsx scripts/generate-biweekly-calculator-chart.ts");
});

test("the by-state copy still reads true", () => {
  const s = medianStateSummary();
  assert.equal(s.rows.length, locations.length);
  assert.equal(s.noTax.length, 7, "the copy lists the no-tax states by name, but the chart label counts them");
  assert.ok(s.noTax.some(r => r.short === "TX"), "Texas is the no-tax reference in the copy");
  assert.ok(s.premiumOnly.length >= 1, "the copy names states with payroll premiums but no income tax");
  assert.ok(s.lightestIncomeTax, "a lightest income-tax state should exist");
  for (const short of ["CA", "NJ", "NY", "MA"]) {
    assert.ok((s.rows.find(r => r.short === short)?.premiums ?? 0) > 0, `${short} premiums are named in the copy`);
  }
  assert.ok(s.gap > 0 && s.typical.net < s.topNet && s.typical.net > s.lowest.net);
});

test("rank wording on the state pages", () => {
  const tx = medianRankFor("TX");
  assert.equal(tx.rank, 1);
  assert.ok(tx.tied > 1, "Texas ties with the other no-tax states");
  const last = medianRankFor(medianStateSummary().lowest.short);
  assert.equal(last.rank, last.total);
});

test("claims in the examples and paycheck-changes copy", () => {
  const rows = exampleRows();
  for (let i = 1; i < rows.length; i += 1) {
    assert.ok(rows[i].federal / rows[i].gross > rows[i - 1].federal / rows[i - 1].gross, "federal share should grow with salary");
    assert.ok(Math.abs((rows[i].socialSecurity + rows[i].medicare) / rows[i].gross - 0.0765) < 1e-9, "FICA is flat 7.65% in the table range");
  }
  const single = perCheck(CALC_DEFAULT_SALARY, "TX").net;
  const head = perCheck(CALC_DEFAULT_SALARY, "TX", { status: "head" }).net;
  const married = perCheck(CALC_DEFAULT_SALARY, "TX", { status: "married" }).net;
  assert.ok(single < head && head < married, "head of household lands between single and married");
  const k = retirementEffect();
  assert.ok(k.dropTX < k.contribution && k.dropCA < k.dropTX, "California falls less because state tax drops too");
  const hand = handCalculation();
  assert.equal(hand.row.rate, 0.22);
  assert.ok(Math.abs(hand.tentative / 26 - hand.check.federal) < 0.005, "hand calculation should match the engine");
  const at75 = scheduleRows().find(r => r.annual === CALC_DEFAULT_SALARY)!;
  assert.ok((at75.biweekly * 26) / 12 > at75.twoChecks, "two checks fall short of the monthly average");
  assert.ok(Math.abs(1 - at75.biweekly / at75.semimonthly - 0.077) < 0.001, "about 7.7% smaller");
});
