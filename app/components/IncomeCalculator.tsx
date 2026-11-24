"use client";

import { useMemo, useState } from "react";
import { withEmbed } from "./EmbedFrame";
import { CalcShell, Grid, Headline, Note, NumField, Row, Rows, SelectField, fmt0, fmt2 } from "./CalcKit";
import { incomeCopy } from "../content/incomeCalculator";

const c = incomeCopy.calculator;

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
  { value: "annual", label: c.options.paidAnnual },
  { value: "monthly", label: c.options.paidMonthly },
  { value: "semimonthly", label: c.options.paidSemimonthly },
  { value: "biweekly", label: c.options.paidBiweekly },
  { value: "weekly", label: c.options.paidWeekly },
  { value: "daily", label: c.options.paidDaily },
  { value: "hourly", label: c.options.paidHourly },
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
    const periodHours = (hours + Math.max(0, overtimeHours)) * weeks;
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
      selfEmploymentTax: total * 0.9235 * 0.153,
    };
  }, [amount, frequency, hoursPerWeek, overtimeHours, overtimeRate, bonus]);

  const hasExtras = r.overtime > 0 || r.bonus > 0;

  return (
    <CalcShell eyebrow={c.eyebrow} title={c.title}>
      <Grid>
        <NumField label={c.fields.amount} value={amount} onChange={setAmount} step={1000} />
        <SelectField<Frequency> label={c.fields.paid} value={frequency} onChange={setFrequency} options={FREQUENCY_OPTIONS} />
        <NumField label={c.fields.hoursPerWeek} value={hoursPerWeek} onChange={setHoursPerWeek} step={1} min={1} max={80} />
        <NumField label={c.fields.overtimeHours} value={overtimeHours} onChange={setOvertimeHours} step={1} max={40} />
        <SelectField<"1.5" | "2">
          label={c.fields.overtimeRate}
          value={overtimeRate}
          onChange={setOvertimeRate}
          options={[
            { value: "1.5", label: c.options.otTimeHalf },
            { value: "2", label: c.options.otDouble },
          ]}
        />
        <NumField label={c.fields.bonus} value={bonus} onChange={setBonus} step={500} />
        <SelectField<IncomeKind>
          label={c.fields.incomeType}
          value={kind}
          onChange={setKind}
          options={[
            { value: "w2", label: c.options.w2 },
            { value: "1099", label: c.options.contractor },
          ]}
        />
      </Grid>

      <Headline
        label={c.headline}
        value={money(r.total)}
        note={kind === "1099" ? c.contractorNote : c.w2Note}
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
        </Rows>
      )}

      <Note>
        {c.assumptions
          .replace("{hoursPerWeek}", String(hoursPerWeek))
          .replace("{weeks}", "52")
          .replace("{multiplier}", overtimeRate)}
      </Note>

      {kind === "1099" && (
        <Note>
          A 1099 contractor pays both halves of FICA: budget about {money(r.selfEmploymentTax)} for self-employment
          tax (15.3% of 92.35% of profit), with federal and state income tax on top. The gross figures above do not
          subtract it.
        </Note>
      )}
    </CalcShell>
  );
}

export default withEmbed(IncomeCalculator);
