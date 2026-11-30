"use client";

import { withEmbed } from "./EmbedFrame";
import { useMemo, useState } from "react";
import {
  CalcShell,
  Grid,
  NumField,
  SelectField,
  Headline,
  Rows,
  Row,
  Note,
  fmt0,
  fmt2,
} from "./CalcKit";
import { estimateOvertime, type OtInputMode } from "../lib/overtimeCalculator";
import type { OtStatus } from "../lib/overtimeDeduction";

type StateOption = { value: string; label: string; noTax: boolean };

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const num0 = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });

/**
 * Full-year "no tax on overtime" estimate. Takes pay, overtime hours, the
 * multiplier, filing status and state, then reports the qualified premium, the
 * capped and phased-out deduction, and the federal income tax it saves. State
 * income tax is deliberately not modelled — only the note changes with state.
 */
function NoTaxOvertimeCalculator({ states }: { states: StateOption[] }) {
  const [mode, setMode] = useState<OtInputMode>("salary");
  const [annualSalary, setAnnualSalary] = useState(60000);
  const [hourlyRate, setHourlyRate] = useState(28.85);
  const [weeklyOtHours, setWeeklyOtHours] = useState(8);
  const [multiplier, setMultiplier] = useState<"1.5" | "2">("1.5");
  const [status, setStatus] = useState<OtStatus>("single");
  const [stateCode, setStateCode] = useState("CA");
  const [otherIncome, setOtherIncome] = useState(0);

  const r = useMemo(
    () =>
      estimateOvertime({
        mode,
        annualSalary,
        hourlyRate,
        weeklyOtHours,
        multiplier: Number(multiplier),
        otherIncome,
        status,
      }),
    [mode, annualSalary, hourlyRate, weeklyOtHours, multiplier, otherIncome, status],
  );

  const state = states.find((s) => s.value === stateCode);

  return (
    <CalcShell
      eyebrow="No Tax on Overtime · tax years 2025–2028"
      title="How much of your overtime escapes federal income tax?"
    >
      <Grid>
        <SelectField<OtInputMode>
          label="Enter your pay as"
          value={mode}
          onChange={setMode}
          options={[
            { value: "salary", label: "Annual salary" },
            { value: "hourly", label: "Hourly rate" },
          ]}
        />
        {mode === "salary" ? (
          <NumField
            label="Annual pay before overtime"
            value={annualSalary}
            onChange={setAnnualSalary}
            step={1000}
            suffix="/yr"
          />
        ) : (
          <NumField
            label="Regular hourly rate"
            value={hourlyRate}
            onChange={setHourlyRate}
            step={0.5}
            suffix="/hr"
          />
        )}
        <NumField
          label="Overtime hours per week"
          value={weeklyOtHours}
          onChange={setWeeklyOtHours}
          step={1}
          max={60}
          suffix="hrs"
        />
        <SelectField<"1.5" | "2">
          label="Overtime multiplier"
          value={multiplier}
          onChange={setMultiplier}
          options={[
            { value: "1.5", label: "Time and a half (1.5×)" },
            { value: "2", label: "Double time (2×)" },
          ]}
        />
        <SelectField<OtStatus>
          label="Filing status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "single", label: "Single" },
            { value: "married", label: "Married filing jointly" },
          ]}
        />
        <SelectField<string>
          label="State"
          value={stateCode}
          onChange={setStateCode}
          options={states.map((s) => ({ value: s.value, label: s.label }))}
        />
        <NumField
          label="Other household income (optional)"
          value={otherIncome}
          onChange={setOtherIncome}
          step={1000}
          suffix="/yr"
        />
      </Grid>

      <Headline
        label="Federal income tax saved for the year"
        value={fmt2(r.saved)}
        note={
          r.otPay > 0
            ? `On ${fmt0(r.otPay)} of overtime pay — ${pct(r.savedShareOfOt)} of it, or ${fmt2(r.savedPerOtHour)} per overtime hour`
            : "Add overtime hours to see the estimate"
        }
      />

      <Rows>
        <Row label="Regular rate used" value={fmt2(r.rate)} />
        <Row label="Overtime hours a year (weekly × 52)" value={`${num0(r.annualOtHours)} hours`} />
        <Row label="Overtime pay at the multiplier you chose" value={fmt0(r.otPay)} />
        <Row
          label="Qualified overtime premium — the FLSA half only"
          value={fmt0(r.qualifiedPremium)}
        />
        {r.excessPremium > 0 && (
          <Row
            label="Premium above the FLSA half (double-time excess, not counted)"
            value={fmt0(r.excessPremium)}
          />
        )}
        <Row label="Estimated modified AGI (base + overtime + other)" value={fmt0(r.magi)} />
        <Row
          label={`Statutory cap (${status === "married" ? "joint" : "single"})`}
          value={fmt0(r.cap)}
        />
        {r.phaseout > 0 && (
          <Row label="Phase-out — $100 per $1,000 over the income limit" value={`− ${fmt0(r.phaseout)}`} />
        )}
        <Row label="Deduction you can claim" value={fmt0(r.deduction)} strong />
        <Row label="Federal income tax without the deduction" value={fmt2(r.taxBefore)} />
        <Row label="Federal income tax with the deduction" value={fmt2(r.taxAfter)} />
        <Row label={"Social Security + Medicare still withheld on overtime (7.65%)"} value={`− ${fmt0(r.ficaOnOt)}`} />
      </Rows>

      <Note>
        {state?.noTax
          ? `${state.label} has no state income tax on wages, so the federal figure above is the whole benefit. `
          : `${state?.label ?? "Your state"} income tax is not included in this estimate. Most states tax overtime as ordinary wages, and whether a state follows the federal deduction varies — check your state's guidance before filing. `}
        The deduction is claimed on your return, not applied to payroll, so your paycheck does not change during
        the year. It covers the premium half of FLSA-required overtime only, is capped at {fmt0(r.cap)}, and
        shrinks by $100 for every $1,000 of modified AGI above the threshold. This is a planning estimate, not
        tax advice.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(NoTaxOvertimeCalculator);
