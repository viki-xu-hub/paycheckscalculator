// Run: npx tsx --test tests/tax-computation.test.ts
// /tax-computation-worksheet and its calculator restate the rate schedule two ways (worksheet rows and
// Tax Table rows). These tests fail if either drifts from the bracket math in capital-gains.json.
import assert from "node:assert/strict";
import test from "node:test";
import {
  capitalGains,
  ordinaryTax,
  statusByKey,
  taxComputationRows,
  taxTableRow,
} from "../app/lib/qualifiedDividends";
import { capitalGainsTax, standardDeduction } from "../app/lib/taxYear2026";

const worksheetTax = (income: number, status: (typeof capitalGains.filingStatuses)[number]) => {
  const row = taxComputationRows(status).find(r => income >= r.from && (r.to === null || income <= r.to));
  assert.ok(row, `no worksheet row for ${income}`);
  return income * row.rate - row.subtraction;
};

test("worksheet rows give the rate-schedule tax at every bracket edge and in between", () => {
  for (const status of capitalGains.filingStatuses) {
    const edges = status.brackets.map(b => b[0]).filter(x => x >= 100000);
    const samples = [100000, 150000, 250000, 500000, 1_000_000, ...edges, ...edges.map(e => e + 1)];
    for (const income of samples) {
      assert.ok(
        Math.abs(worksheetTax(income, status) - ordinaryTax(income, status)) < 0.01,
        `${status.key} at ${income}`,
      );
    }
  }
});

test("Tax Table rows have the 1040 widths and switch off at $100,000", () => {
  const single = capitalGains.filingStatuses.find(s => s.key === "single")!;
  assert.deepEqual(taxTableRow(3, single), { from: 0, to: 5, tax: 0 });
  assert.equal(taxTableRow(17, single)!.from, 15);
  assert.equal(taxTableRow(17, single)!.to, 25);
  assert.equal(taxTableRow(2999, single)!.to - taxTableRow(2999, single)!.from, 25);
  assert.equal(taxTableRow(3000, single)!.from, 3000);
  assert.equal(taxTableRow(3000, single)!.to, 3050);
  assert.equal(taxTableRow(99_999, single)!.from, 99_950);
  assert.equal(taxTableRow(100_000, single), null);
});

test("Tax Table amount is the midpoint tax rounded to the dollar, within $6.50 of exact", () => {
  for (const status of capitalGains.filingStatuses) {
    for (let income = 3000; income < 100000; income += 1237) {
      const row = taxTableRow(income, status)!;
      assert.equal(row.tax, Math.round(ordinaryTax((row.from + row.to) / 2, status)));
      // A $50 row at the 22% rate is at most $5.50 from either edge, plus rounding.
      assert.ok(Math.abs(row.tax - ordinaryTax(income, status)) <= 6.5, `${status.key} at ${income}`);
    }
  }
});


test("2026 standard deduction with age, blindness and dependent rules (Rev. Proc. 2025-32 §3.14)", () => {
  const sd = (key: string, boxes: number, dependent = false, earnedIncome = 0) =>
    standardDeduction({ status: statusByKey[key], boxes, dependent, earnedIncome }).total;
  assert.equal(sd("single", 0), 16100);
  assert.equal(sd("married", 0), 32200);
  assert.equal(sd("head", 0), 24150);
  assert.equal(sd("single", 1), 18150);
  assert.equal(sd("head", 1), 26200);
  assert.equal(sd("married", 2), 35500);
  assert.equal(sd("married", 4), 38800);
  assert.equal(sd("separate", 1), 17750);
  assert.equal(sd("single", 0, true, 0), 1350);
  assert.equal(sd("single", 0, true, 6000), 6450);
  assert.equal(sd("single", 0, true, 20000), 16100);
});

test("capital gains tax stacks gains on top of ordinary income", () => {
  const single = statusByKey.single;
  const ex = capitalGainsTax(40000, 0, 20000, single);
  assert.equal(ex.atZero, 9450);
  assert.equal(ex.atFifteen, 10550);
  assert.ok(Math.abs(ex.gainTax - 1582.5) < 0.01);

  const rich = capitalGainsTax(600000, 0, 100000, single);
  assert.equal(rich.atTwenty, 100000);
  assert.ok(Math.abs(rich.gainTax - 20000) < 0.01);

  const short = capitalGainsTax(40000, 20000, 0, single);
  assert.ok(Math.abs(short.gainTax - 3360) < 0.01);
  assert.ok(Math.abs(short.shortTermTax - 3360) < 0.01);
});
