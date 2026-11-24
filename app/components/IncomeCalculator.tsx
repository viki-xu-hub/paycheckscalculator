"use client";

import { useMemo, useState } from "react";
import { withEmbed } from "./EmbedFrame";
import { CalcShell, Grid, Headline, Note, NumField, Row, Rows, SelectField, fmt0, fmt2 } from "./CalcKit";

/** Cents matter on an hourly rate, not on an annual salary. */
const money = (n: number) => (n >= 1000 ? fmt0(n) : fmt2(n));

type Frequency = "annual" | "monthly" | "semimonthly" | "biweekly" | "weekly" | "daily" | "hourly";
type IncomeKind = "w2" | "1099";

/** Periods per year for each input frequency. "hourly" is handled with actual hours worked. */
const PERIODS: Record<Exclude<Frequency, "hourly">, number> = {
  annual: 1,
  monthly: 12,
  semimonthly: 24,
  biweekly: 26,
  weekly: 52,
  daily: 260,
};

const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: "annual", label: "Per year" },
  { value: "monthly", label: "Per month" },
  { value: "semimonthly", label: "Per semimonthly check (24)" },
  { value: "biweekly", label: "Per biweekly check (26)" },
  { value: "weekly", label: "Per week" },
  { value: "daily", label: "Per day (260 days)" },
  { value: "hourly", label: "Per hour" },
];

/**
 * Gross-only income conversion: one pay figure in, every pay period out.
 * No tax, FICA or deduction logic lives here on purpose — the page it sits on
 * is the pre-tax conversion page, and the after-tax tools are linked from it.
 */
function IncomeCalculator() {
  const [amount, setAmount] = useState(60000);
  const [frequency, setFrequency] = useState<Frequency>("annual");
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [overtimeHours, setOvertimeHours] = useState(0);
  const [overtimeRate, setOvertimeRate] = useState<"1.5" | "2">("1.5");
  const [bonus, setBonus] = useState(0);
  const [kind, setKind] = useState<IncomeKind>("w2");

  const r = useMemo(() => {
    const weeks = 52;
    const hours = Math.max(1, hoursPerWeek);
    const base =
      frequency === "hourly" ? Math.max(0, amount) * hours * weeks : Math.max(0, amount) * PERIODS[frequency];
    const hourlyRate = base / (hours * weeks);
    const overtime = Math.max(0, overtimeHours) * hourlyRate * Number(overtimeRate) * weeks;
    const bonusAnnual = Math.max(0, bonus);
    const total = base + overtime + bonusAnnual;
    const periodHours = hours * weeks;
    return {
      base,
      overtime,
      bonus: bonusAnnual,
      total,
      perHour: total / periodHours,
      perDay: total / 260,
      perWeek: total / weeks,
      perBiweekly: total / 26,
      perSemimonthly: total / 24,
      perMonth: total / 12,
      hourlyRate,
    };
  }, [amount, frequency, hoursPerWeek, overtimeHours, overtimeRate, bonus]);

  const hasExtras = r.overtime > 0 || r.bonus > 0;

  return (
    <CalcShell eyebrow="Income Calculator" title="Convert any pay figure across every period">
      <Grid>
        <NumField label="Amount" value={amount} onChange={setAmount} step={1000} />
        <SelectField<Frequency> label="Paid" value={frequency} onChange={setFrequency} options={FREQUENCY_OPTIONS} />
        <NumField label="Hours per week" value={hoursPerWeek} onChange={setHoursPerWeek} step={1} min={1} max={80} />
        <NumField label="Overtime hours per week" value={overtimeHours} onChange={setOvertimeHours} step={1} max={40} />
        <SelectField<"1.5" | "2">
          label="Overtime rate"
          value={overtimeRate}
          onChange={setOvertimeRate}
          options={[
            { value: "1.5", label: "Time and a half (1.5×)" },
            { value: "2", label: "Double time (2×)" },
          ]}
        />
        <NumField label="Bonus per year" value={bonus} onChange={setBonus} step={500} />
        <SelectField<IncomeKind>
          label="Income type"
          value={kind}
          onChange={setKind}
          options={[
            { value: "w2", label: "W-2 employee" },
            { value: "1099", label: "1099 contractor" },
          ]}
        />
      </Grid>

      <Headline
        label="Annual income before tax"
        value={money(r.total)}
        note={
          kind === "1099"
            ? "1099 gross receipts, before business expenses and self-employment tax"
            : "Gross wages, before federal income tax, state income tax and FICA"
        }
      />

      <Rows>
        <Row label="Per hour" value={fmt2(r.perHour)} />
        <Row label="Per day (260 working days)" value={money(r.perDay)} />
        <Row label="Per week" value={money(r.perWeek)} />
        <Row label="Per biweekly check (26)" value={money(r.perBiweekly)} />
        <Row label="Per semimonthly check (24)" value={money(r.perSemimonthly)} />
        <Row label="Per month" value={money(r.perMonth)} />
        <Row label="Per year" value={money(r.total)} strong />
      </Rows>

      {hasExtras && (
        <Rows>
          <Row label="Base pay per year" value={money(r.base)} />
          {r.overtime > 0 && (
            <Row
              label={`Overtime per year (${overtimeHours} h/wk at ${fmt2(r.hourlyRate)} × ${overtimeRate})`}
              value={money(r.overtime)}
            />
          )}
          {r.bonus > 0 && <Row label="Bonus per year" value={money(r.bonus)} />}
          <Row label="Total per year" value={money(r.total)} strong />
        </Rows>
      )}

      <Note>
        {kind === "1099"
          ? "1099 income arrives with nothing withheld. Income tax and the 15.3% self-employment tax are settled on your return, so neither is subtracted from these figures. Subtract business expenses from gross receipts first to get the income shown here."
          : "Every figure is gross pay: no federal or state income tax, Social Security, Medicare or benefit deductions are removed. For take-home pay, use the paycheck calculator for your state."}{" "}
        {hoursPerWeek} hours a week over 52 weeks is {(hoursPerWeek * 52).toLocaleString()} hours a year; overtime adds only the hours you
        enter, at the regular rate × {overtimeRate}.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(IncomeCalculator);
