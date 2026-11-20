"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import { CalcShell, Grid, NumField, SelectField, Headline, Rows, Row, Note, fmt0, fmt2 } from "./CalcKit";
import { DUE_DATES, EST_YEAR, HIGH_INCOME_AGI, estimatedTax } from "../lib/estimatedTax";
import type { FilingStatusKey } from "../lib/qualifiedDividends";

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <label htmlFor={id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#334155", marginTop: 14 }}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function EstimatedTaxCalculator() {
  const [status, setStatus] = useState<FilingStatusKey>("single");
  const [selfEmployment, setSelfEmployment] = useState(80000);
  const [wages, setWages] = useState(0);
  const [otherIncome, setOtherIncome] = useState(0);
  const [withholding, setWithholding] = useState(0);
  const [credits, setCredits] = useState(0);
  const [usePrior, setUsePrior] = useState(true);
  const [priorYearTax, setPriorYearTax] = useState(12000);
  const [priorHigh, setPriorHigh] = useState(false);
  const [qbi, setQbi] = useState(true);
  const [paidSoFar, setPaidSoFar] = useState(0);

  const r = useMemo(
    () =>
      estimatedTax({
        status,
        selfEmployment,
        wages,
        otherIncome,
        withholding,
        credits,
        priorYearTax: usePrior ? priorYearTax : null,
        priorYearHighIncome: priorHigh,
        qbi,
        paidSoFar,
      }),
    [status, selfEmployment, wages, otherIncome, withholding, credits, usePrior, priorYearTax, priorHigh, qbi, paidSoFar],
  );

  const basis =
    r.priorYearTarget != null && r.priorYearTarget <= r.currentYearTarget
      ? `${priorHigh ? "110%" : "100%"} of last year's tax`
      : `90% of your ${EST_YEAR} tax`;

  return (
    <CalcShell eyebrow={`${EST_YEAR} Estimated Tax Calculator`} title="Your quarterly estimated tax payment">
      <Grid>
        <SelectField<FilingStatusKey>
          label="Filing status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "single", label: "Single" },
            { value: "married", label: "Married filing jointly" },
            { value: "head", label: "Head of household" },
            { value: "separate", label: "Married filing separately" },
          ]}
        />
        <NumField label="Self-employment profit (1099, Schedule C)" value={selfEmployment} onChange={setSelfEmployment} step={1000} />
        <NumField label="W-2 wages" value={wages} onChange={setWages} step={1000} />
        <NumField label="Other income (interest, rent, short-term gains)" value={otherIncome} onChange={setOtherIncome} step={500} />
        <NumField label="Federal tax withheld from wages" value={withholding} onChange={setWithholding} step={100} />
        <NumField label="Tax credits (e.g. child tax credit)" value={credits} onChange={setCredits} step={100} />
        <NumField label={`Estimated payments already made for ${EST_YEAR}`} value={paidSoFar} onChange={setPaidSoFar} step={100} />
        {usePrior && <NumField label={`Total tax on your ${EST_YEAR - 1} return`} value={priorYearTax} onChange={setPriorYearTax} step={500} />}
      </Grid>
      <Check label={`Use last year's tax as a safe harbor (${EST_YEAR - 1} Form 1040, line 24)`} checked={usePrior} onChange={setUsePrior} />
      {usePrior && (
        <Check
          label={`${EST_YEAR - 1} AGI was over ${fmt0(HIGH_INCOME_AGI[status])} (use 110%)`}
          checked={priorHigh}
          onChange={setPriorHigh}
        />
      )}
      <Check label="Take the 20% qualified business income deduction" checked={qbi} onChange={setQbi} />

      {r.paymentsRequired ? (
        <Headline
          label="Pay each quarter"
          value={fmt2(r.quarterlyPayment)}
          note={`${fmt0(r.dueAfterWithholding)} for the year, based on ${basis}${
            paidSoFar > 0 ? ` · ${fmt0(r.remainingAfterPaid)} still to pay` : ""
          }`}
        />
      ) : (
        <Headline
          label="Estimated payments"
          value="None required"
          note={
            r.balanceAfterWithholding < 1000
              ? "Withholding leaves less than $1,000 owed when you file, so there is no underpayment penalty."
              : "Your withholding already covers the safe-harbor amount."
          }
        />
      )}

      <Rows>
        {r.seTax > 0 && <Row label="Self-employment tax (15.3% of 92.35% of profit)" value={fmt2(r.seTax)} />}
        {r.additionalMedicare > 0 && <Row label="Additional Medicare tax (0.9%)" value={fmt2(r.additionalMedicare)} />}
        <Row label="Adjusted gross income" value={fmt2(r.agi)} />
        <Row label="Standard deduction" value={`− ${fmt2(r.standardDeduction)}`} />
        {r.qbiDeduction > 0 && <Row label="Qualified business income deduction" value={`− ${fmt2(r.qbiDeduction)}`} />}
        <Row label="Taxable income" value={fmt2(r.taxableIncome)} />
        <Row label="Federal income tax" value={fmt2(r.incomeTax)} />
        {r.creditsUsed > 0 && <Row label="Credits" value={`− ${fmt2(r.creditsUsed)}`} />}
        <Row label={`Total ${EST_YEAR} federal tax`} value={fmt2(r.totalTax)} strong />
        <Row label={`90% of ${EST_YEAR} tax`} value={fmt2(r.currentYearTarget)} />
        {r.priorYearTarget != null && <Row label={`${priorHigh ? "110%" : "100%"} of ${EST_YEAR - 1} tax`} value={fmt2(r.priorYearTarget)} />}
        <Row label="Required annual payment (smaller of the two)" value={fmt2(r.requiredAnnualPayment)} strong />
        {withholding > 0 && <Row label="Less withholding" value={`− ${fmt2(withholding)}`} />}
        <Row label="Owed at filing if you pay only the safe harbor" value={fmt2(Math.max(0, r.totalTax - withholding - Math.max(0, r.dueAfterWithholding)))} />
      </Rows>

      {r.paymentsRequired && (
        <Rows>
          {DUE_DATES.map(d => (
            <Row key={d.quarter} label={`${d.quarter} payment — due ${d.date}`} value={fmt2(r.quarterlyPayment)} />
          ))}
        </Rows>
      )}

      <Note>
        Federal only. Assumes the standard deduction and ordinary income; qualified dividends and long-term gains are
        taxed at lower rates, so run them through the{" "}
        <a className="text-link" href="/how-much-tax-on-capital-gains">capital gains calculator</a>. The QBI deduction is
        simplified and ignores the wage and property limits that apply at higher incomes. Most states have their own
        estimated payments.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(EstimatedTaxCalculator);
