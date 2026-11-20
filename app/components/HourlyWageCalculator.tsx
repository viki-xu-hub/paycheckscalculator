"use client";

import { withEmbed } from "./EmbedFrame";
import { useMemo, useState } from "react";
import { CalcShell, Grid, NumField, SelectField, Headline, Note, fmt0, fmt2 } from "./CalcKit";
import { supportedStates } from "./PaycheckCalculator";
import { calculatePaycheck, type FilingStatus, type SupportedState } from "../lib/payroll";

type Mode = "toSalary" | "toHourly";

/**
 * Hourly wage ↔ salary converter. Gross figures are plain arithmetic
 * (rate × hours × weeks); the after-tax column runs the same 2026 payroll
 * engine as the paycheck calculators.
 */
function HourlyWageCalculator({ defaultRate = 25 }: { defaultRate?: number }) {
  const [mode, setMode] = useState<Mode>("toSalary");
  const [rate, setRate] = useState(defaultRate);
  const [salary, setSalary] = useState(60000);
  const [hours, setHours] = useState(40);
  const [weeks, setWeeks] = useState(52);
  const [state, setState] = useState<SupportedState>("TX");
  const [status, setStatus] = useState<FilingStatus>("single");

  const r = useMemo(() => {
    const h = Math.max(0, hours);
    const w = Math.max(0, weeks);
    const annualHours = h * w;
    const annual = mode === "toSalary" ? Math.max(0, rate) * annualHours : Math.max(0, salary);
    const hourly = annualHours > 0 ? annual / annualHours : 0;
    const pay = calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status, state });
    const keep = annual > 0 ? pay.netAnnual / annual : 0;
    const rows: [string, number][] = [
      ["Hourly", hourly],
      [`Daily (${(h / 5).toFixed(h % 5 ? 1 : 0)} hours)`, hourly * (h / 5)],
      ["Weekly", hourly * h],
      ["Biweekly", annual / 26],
      ["Semimonthly", annual / 24],
      ["Monthly", annual / 12],
      ["Annual", annual],
    ];
    return { annual, hourly, annualHours, netAnnual: pay.netAnnual, keep, rows };
  }, [mode, rate, salary, hours, weeks, state, status]);

  const stateName = supportedStates.find(s => s.code === state)?.name ?? state;

  return (
    <CalcShell eyebrow="Hourly Wage Calculator" title={mode === "toSalary" ? "Hourly wage to annual salary" : "Annual salary to hourly wage"}>
      <Grid>
        <SelectField<Mode>
          label="Convert"
          value={mode}
          onChange={setMode}
          options={[
            { value: "toSalary", label: "Hourly → salary" },
            { value: "toHourly", label: "Salary → hourly" },
          ]}
        />
        {mode === "toSalary" ? (
          <NumField label="Hourly wage ($)" value={rate} onChange={setRate} step={0.25} />
        ) : (
          <NumField label="Annual salary ($)" value={salary} onChange={setSalary} step={1000} />
        )}
        <NumField label="Hours per week" value={hours} onChange={setHours} max={168} />
        <NumField label="Paid weeks per year" value={weeks} onChange={setWeeks} max={52} />
        <SelectField<SupportedState>
          label="State (for after-tax pay)"
          value={state}
          onChange={setState}
          options={supportedStates.map(s => ({ value: s.code, label: s.name }))}
        />
        <SelectField<FilingStatus>
          label="Filing status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "single", label: "Single" },
            { value: "married", label: "Married filing jointly" },
            { value: "head", label: "Head of household" },
          ]}
        />
      </Grid>

      <Headline
        label={mode === "toSalary" ? "Annual salary" : "Hourly wage"}
        value={mode === "toSalary" ? fmt0(r.annual) : fmt2(r.hourly)}
        note={`${r.annualHours.toLocaleString("en-US")} paid hours a year · about ${fmt0(r.netAnnual)} after tax in ${stateName} (${(r.keep * 100).toFixed(0)}% kept)`}
      />

      <div className="table-wrap" style={{ marginTop: 18 }}>
        <table>
          <thead>
            <tr><th>Period</th><th>Gross pay</th><th>After tax</th></tr>
          </thead>
          <tbody>
            {r.rows.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{fmt2(value)}</td>
                <td>{fmt2(value * r.keep)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Note>
        Gross pay is wage × hours × weeks, before overtime. After-tax pay applies the 2026 federal, FICA and{" "}
        {stateName} withholding rates for a full year at this pay, with no pre-tax deductions. For overtime and
        a full paycheck breakdown, use the <a className="text-link" href="/hourly-paycheck-calculator">hourly paycheck calculator</a>.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(HourlyWageCalculator);
