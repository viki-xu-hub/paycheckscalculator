// Run: npx tsx --test tests/estimated-tax.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { estimatedTax, type EstimatedTaxInput } from "../app/lib/estimatedTax";

const base: EstimatedTaxInput = {
  status: "single",
  selfEmployment: 0,
  wages: 0,
  otherIncome: 0,
  withholding: 0,
  credits: 0,
  priorYearTax: null,
  priorYearHighIncome: false,
  qbi: false,
  paidSoFar: 0,
};
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);

test("single freelancer, $80,000 profit, matches the worksheet page example", () => {
  const r = estimatedTax({ ...base, selfEmployment: 80000, priorYearTax: 12000, qbi: true });
  near(r.seTax, 11303.64);
  near(r.agi, 74348.18);
  near(r.qbiDeduction, 11649.64);
  near(r.taxableIncome, 46598.54);
  near(r.incomeTax, 5343.82);
  near(r.totalTax, 16647.46);
  // Prior-year safe harbor ($12,000) is smaller than 90% of this year's tax.
  near(r.requiredAnnualPayment, 12000);
  near(r.quarterlyPayment, 3000);
  assert.equal(r.paymentsRequired, true);
});

test("110% prior-year rule raises the safe harbor", () => {
  const r = estimatedTax({ ...base, selfEmployment: 80000, priorYearTax: 12000, priorYearHighIncome: true, qbi: true });
  near(r.requiredAnnualPayment, 13200);
});

test("W-2 earner whose withholding covers the tax owes no estimated payments", () => {
  const r = estimatedTax({ ...base, wages: 60000, otherIncome: 5000, withholding: 6000, priorYearTax: 7000 });
  near(r.incomeTax, 5620);
  assert.equal(r.paymentsRequired, false);
  assert.equal(r.quarterlyPayment, 0);
});

test("under $1,000 owed after withholding means no payments", () => {
  const r = estimatedTax({ ...base, wages: 60000, otherIncome: 5000, withholding: 4800 });
  assert.ok(r.balanceAfterWithholding < 1000);
  assert.equal(r.paymentsRequired, false);
});

test("W-2 wages use up the Social Security wage base before SE income", () => {
  const r = estimatedTax({ ...base, wages: 184500, selfEmployment: 50000 });
  near(r.seSocialSecurity, 0);
  near(r.seMedicare, 50000 * 0.9235 * 0.029);
});

test("payments already made reduce what is left", () => {
  const r = estimatedTax({ ...base, selfEmployment: 80000, priorYearTax: 12000, qbi: true, paidSoFar: 9000 });
  near(r.remainingAfterPaid, 3000);
});
