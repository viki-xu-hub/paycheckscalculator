"use client";

import { withEmbed } from "./EmbedFrame";
import { useMemo, useState } from "react";
import { CalcShell, Grid, NumField, DateField, SelectField, Headline, Rows, Row, Note, fmt2 } from "./CalcKit";

type Freq = "weekly" | "biweekly" | "semimonthly" | "monthly";
const PERIODS: Record<Freq, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

const YEAR = 2026;
const DEFAULT_THROUGH = `${YEAR}-08-31`;
const HOURS_PER_YEAR = 2080; // 40 hours × 52 weeks

/** Parse YYYY-MM-DD without touching the local timezone. */
function parseDate(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1) return null;
  return { y, mo, d };
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y: number, mo: number) => new Date(Date.UTC(y, mo, 0)).getUTCDate();

/**
 * Year-to-date projector. The primary mode needs only the YTD figure off a
 * pay stub and the date it runs through; the pay-period mode underneath is
 * the stricter lender-style annualisation.
 */
function YtdCalculator() {
  const [ytd, setYtd] = useState(40000);
  const [through, setThrough] = useState(DEFAULT_THROUGH);

  const [freq, setFreq] = useState<Freq>("biweekly");
  const [periodsPaid, setPeriodsPaid] = useState(17);

  const byDate = useMemo(() => {
    const p = parseDate(through) ?? parseDate(DEFAULT_THROUGH)!;
    const dim = daysInMonth(p.y, p.mo);
    const day = Math.min(p.d, dim);
    const yearDays = isLeap(p.y) ? 366 : 365;
    const dayOfYear =
      (Date.UTC(p.y, p.mo - 1, day) - Date.UTC(p.y, 0, 1)) / 86_400_000 + 1;
    const monthsElapsed = p.mo - 1 + day / dim;
    const income = Math.max(0, ytd);
    const monthly = income / monthsElapsed;
    const annual = monthly * 12;
    return {
      monthly,
      daily: income / dayOfYear,
      annual,
      hourly: annual / HOURS_PER_YEAR,
      monthsElapsed,
      dayOfYear,
      yearDays,
    };
  }, [ytd, through]);

  const byPeriod = useMemo(() => {
    const total = PERIODS[freq];
    const paid = Math.min(Math.max(1, periodsPaid), total);
    const perPeriod = Math.max(0, ytd) / paid;
    const projected = perPeriod * total;
    return { perPeriod, projected, remaining: total - paid, monthly: projected / 12 };
  }, [ytd, freq, periodsPaid]);

  return (
    <CalcShell eyebrow="YTD Calculator" title="Enter your YTD income and the date it runs through">
      <Grid>
        <NumField label="YTD income (gross, from your pay stub)" value={ytd} onChange={setYtd} step={500} />
        <DateField
          label="Year to date through"
          value={through}
          onChange={setThrough}
          min={`${YEAR}-01-01`}
          max={`${YEAR}-12-31`}
        />
      </Grid>

      <Headline
        label="Projected annual income"
        value={fmt2(byDate.annual)}
        note={`${byDate.monthsElapsed.toFixed(2)} months · day ${byDate.dayOfYear} of ${byDate.yearDays}`}
      />

      <Rows>
        <Row label="Average monthly income" value={fmt2(byDate.monthly)} />
        <Row label="Average daily income" value={fmt2(byDate.daily)} />
        <Row label="Equivalent hourly rate (2,080 h/yr)" value={fmt2(byDate.hourly)} />
        <Row label="Projected annual income" value={fmt2(byDate.annual)} strong />
      </Rows>

      <details style={{ marginTop: 20 }}>
        <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
          Know your pay periods? Annualize by paycheck count instead
        </summary>
        <Grid>
          <SelectField<Freq>
            label="Pay frequency"
            value={freq}
            onChange={setFreq}
            options={[
              { value: "weekly", label: "Weekly (52)" },
              { value: "biweekly", label: "Biweekly (26)" },
              { value: "semimonthly", label: "Semimonthly (24)" },
              { value: "monthly", label: "Monthly (12)" },
            ]}
          />
          <NumField
            label="Pay periods so far"
            value={periodsPaid}
            onChange={setPeriodsPaid}
            step={1}
            min={1}
            max={PERIODS[freq]}
          />
        </Grid>
        <Rows>
          <Row label="Average gross per pay period" value={fmt2(byPeriod.perPeriod)} />
          <Row label="Monthly income from YTD" value={fmt2(byPeriod.monthly)} />
          <Row label={`Still to be paid (${byPeriod.remaining} periods)`} value={fmt2(byPeriod.perPeriod * byPeriod.remaining)} />
          <Row label="Projected annual gross" value={fmt2(byPeriod.projected)} strong />
        </Rows>
      </details>

      <Note>
        Both methods straight-line your year: they assume the rest of the year looks like the part
        already paid. Bonuses, commission, unpaid leave or a mid-year raise will pull the real figure
        away from the projection. Lenders prefer the pay-period method, because a pay date that
        falls just after your stub&apos;s date can make the calendar method run a little low.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(YtdCalculator);
