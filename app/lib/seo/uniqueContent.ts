import occupationsRaw from "../../data/occupations.json";
import { calculatePaycheck, type SupportedState } from "../payroll";
import { locations } from "../locations";

/**
 * Per-page content for the programmatic /hourly/N and /salary/N pages.
 *
 * Everything here is derived from data so that no two pages carry the same
 * paragraph: which occupations sit near the wage, where the wage falls in the
 * national distribution, and worked overtime / raise examples run through the
 * real withholding engine.
 */

export type Occupation = {
  code: string; title: string; employment: number;
  medianHourly: number; medianAnnual: number;
  p25Hourly: number; p75Hourly: number; p25Annual: number; p75Annual: number;
};

const occupations: Occupation[] = (occupationsRaw.rows as [string, string, number, number, number, number, number, number, number][])
  .map(([code, title, employment, medianHourly, medianAnnual, p25Hourly, p75Hourly, p25Annual, p75Annual]) =>
    ({ code, title, employment, medianHourly, medianAnnual, p25Hourly, p75Hourly, p25Annual, p75Annual }));

export type WageBasis = "median" | "p25" | "p75";
export type JobMatch = { jobs: Occupation[]; basis: WageBasis };

export const OES = {
  release: occupationsRaw.release,            // "May 2025"
  sourceUrl: occupationsRaw.sourceUrl,
  // All Occupations row, national_M2025_dl.xlsx
  medianHourly: 24.51,
  medianAnnual: 50980,
  p25Hourly: 18.07,
  p75Hourly: 38.71,
  p25Annual: 37590,
  p75Annual: 80520,
  federalMinimumWage: 7.25,
};

/** What the state tables cover: every state plus DC and New York City. */
const STATE_COUNT = locations.filter(l => l.short.length === 2 && l.short !== "DC").length;
export const LOCATION_SCOPE = `all ${STATE_COUNT} states, DC and New York City`;

const money0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("en-US");

/**
 * Occupations whose wage sits closest to the page's wage.
 *
 * `halfGap` is half the distance to the neighbouring page on the same axis, so
 * adjacent pages get (mostly) disjoint lists. We look at the median first; if
 * too few occupations have a median that close (the bottom and top of the
 * scale), we match on the 25th percentile ("entry-level pay in these jobs") or
 * the 75th percentile ("experienced pay in these jobs") instead, and tell the
 * reader which one we used.
 */
function within(key: keyof Occupation, value: number, band: number) {
  return occupations.filter(o => Math.abs((o[key] as number) - value) <= band)
    .sort((a, b) => Math.abs((a[key] as number) - value) - Math.abs((b[key] as number) - value) || b.employment - a.employment);
}

function match(axis: "hourly" | "annual", value: number, halfGap: number, count: number, min = 5): JobMatch {
  const floor = axis === "hourly" ? 0.25 : 250;
  const keys: [WageBasis, keyof Occupation][] = axis === "hourly"
    ? [["median", "medianHourly"], ["p25", "p25Hourly"], ["p75", "p75Hourly"]]
    : [["median", "medianAnnual"], ["p25", "p25Annual"], ["p75", "p75Annual"]];
  // Try each basis with a modest widening; prefer the median whenever it can fill the list.
  for (const [basis, key] of keys) {
    let band = Math.max(halfGap, floor);
    for (let i = 0; i < 3; i++) {
      const hits = within(key, value, band);
      if (hits.length >= min) return { jobs: hits.slice(0, count), basis };
      band *= 1.5;
    }
  }
  // Still thin: take whatever is nearest on the median, however far.
  return { jobs: within("medianHourly" === keys[0][1] ? "medianHourly" : "medianAnnual", value, Number.POSITIVE_INFINITY).slice(0, count), basis: "median" };
}

export function occupationsNearHourly(rate: number, neighbours: number[] = [], count = 8): JobMatch {
  const gaps = neighbours.map(n => Math.abs(n - rate) / 2).filter(g => g > 0);
  return match("hourly", rate, gaps.length ? Math.min(...gaps) : 1, count);
}

export function occupationsNearSalary(amount: number, neighbours: number[] = [], count = 8): JobMatch {
  const gaps = neighbours.map(n => Math.abs(n - amount) / 2).filter(g => g > 0);
  return match("annual", amount, gaps.length ? Math.min(...gaps) : 1500, count);
}

export function basisLabel(basis: WageBasis): string {
  return basis === "median" ? "median" : basis === "p25" ? "25th-percentile (entry-level)" : "75th-percentile (experienced)";
}

export function wageFor(o: Occupation, basis: WageBasis, axis: "hourly" | "annual"): number {
  if (axis === "hourly") return basis === "median" ? o.medianHourly : basis === "p25" ? o.p25Hourly : o.p75Hourly;
  return basis === "median" ? o.medianAnnual : basis === "p25" ? o.p25Annual : o.p75Annual;
}

/** One sentence built from the page's own occupation list, so it differs wherever the list does. */
export function occupationsSummary(m: JobMatch, unit: "hour" | "year"): string {
  const { jobs, basis } = m;
  if (!jobs.length) return "";
  const axis = unit === "hour" ? "hourly" : "annual";
  const biggest = [...jobs].sort((a, b) => b.employment - a.employment)[0];
  const vals = jobs.map(j => wageFor(j, basis, axis));
  const f = (n: number) => unit === "hour" ? money2.format(n) : money0.format(n);
  const total = jobs.reduce((a, j) => a + j.employment, 0);
  const what = basis === "median" ? "median" : basis === "p25" ? "entry-level (25th-percentile)" : "experienced (75th-percentile)";
  return `The largest of these is ${biggest.title} — about ${formatEmployment(biggest.employment)} jobs nationwide with a ${what} wage of ${f(wageFor(biggest, basis, axis))} a${unit === "hour" ? "n hour" : " year"} — and together the ${jobs.length} occupations listed employ roughly ${formatEmployment(total)} people, with ${what} pay between ${f(Math.min(...vals))} and ${f(Math.max(...vals))}.`;
}

const TOTAL_EMPLOYMENT = occupations.reduce((a, o) => a + o.employment, 0);

/** Share of jobs (employment-weighted, across the 451 tracked occupations) whose median wage is below the given value. */
export function shareOfJobsBelow(key: "medianHourly" | "medianAnnual", value: number): number {
  const below = occupations.filter(o => o[key] < value).reduce((a, o) => a + o.employment, 0);
  return Math.round((below / TOTAL_EMPLOYMENT) * 100);
}

/** Where an hourly wage sits in the national distribution — one paragraph, five distinct versions. */
export function hourlyPositionText(rate: number): { heading: string; body: string } {
  const r = hourlyPositionBase(rate);
  const share = shareOfJobsBelow("medianHourly", rate);
  return { heading: r.heading, body: `${r.body} Weighted by employment, about ${share}% of the ${formatEmployment(TOTAL_EMPLOYMENT)} U.S. jobs in the ${occupations.length} occupations we track have a median wage below $${rate} an hour.` };
}

function hourlyPositionBase(rate: number): { heading: string; body: string } {
  const vsMedian = rate / OES.medianHourly;
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  if (rate < OES.p25Hourly) {
    return {
      heading: `Where $${rate} an hour sits among U.S. wages`,
      body: `$${rate} an hour is ${money2.format(rate - OES.federalMinimumWage)} above the federal minimum wage of $${OES.federalMinimumWage.toFixed(2)}, but it is below the 25th-percentile wage for all U.S. occupations (${money2.format(OES.p25Hourly)} in the BLS ${OES.release} survey). In other words, roughly three out of four American workers earn more than $${rate} an hour, and many states set their own minimum wage above this level. The national median is ${money2.format(OES.medianHourly)}, so $${rate} is about ${pct(vsMedian)} of a typical wage.`,
    };
  }
  if (rate < OES.medianHourly) {
    return {
      heading: `Where $${rate} an hour sits among U.S. wages`,
      body: `$${rate} an hour lands between the 25th percentile (${money2.format(OES.p25Hourly)}) and the national median (${money2.format(OES.medianHourly)}) for all U.S. occupations in the BLS ${OES.release} survey. It is ${money2.format(OES.medianHourly - rate)} an hour, or about ${money0.format((OES.medianHourly - rate) * 2080)} a year, below what the typical full-time worker earns — a gap that a single raise or a credential in many of the trades listed below would close.`,
    };
  }
  if (rate < OES.p75Hourly) {
    return {
      heading: `Where $${rate} an hour sits among U.S. wages`,
      body: `$${rate} an hour is above the national median of ${money2.format(OES.medianHourly)} (BLS ${OES.release}) — about ${pct(vsMedian)} of the typical U.S. wage — but still below the 75th percentile of ${money2.format(OES.p75Hourly)}. That puts $${rate} an hour in the upper-middle of the wage distribution: more than half of American workers earn less, and it is a common rate for experienced tradespeople, technicians and administrative specialists.`,
    };
  }
  if (rate < 60) {
    return {
      heading: `Where $${rate} an hour sits among U.S. wages`,
      body: `At $${rate} an hour you are in the top quarter of U.S. earners: the 75th-percentile wage across all occupations is ${money2.format(OES.p75Hourly)} in the BLS ${OES.release} survey, and $${rate} is ${pct(vsMedian)} of the national median (${money2.format(OES.medianHourly)}). Wages at this level are typical of licensed professionals, engineers, nurses and senior technical roles, and at 40 hours a week they cross the ${money0.format(rate * 2080)} annual mark before overtime.`,
    };
  }
  return {
    heading: `Where $${rate} an hour sits among U.S. wages`,
    body: `$${rate} an hour is ${vsMedian.toFixed(1)}× the national median wage of ${money2.format(OES.medianHourly)} and well beyond the 75th percentile of ${money2.format(OES.p75Hourly)} (BLS ${OES.release}). Rates like this are usually paid to physicians, executives, senior engineers, attorneys and specialised contractors — and at this income level the Social Security wage base ($184,500 in 2026) and the Additional Medicare Tax start to matter, which is why the after-tax figures below flatten out compared with lower rates.`,
  };
}

/** Where an annual salary sits in the national distribution — one paragraph, five distinct versions. */
export function salaryPositionText(amount: number): { heading: string; body: string } {
  const r = salaryPositionBase(amount);
  const share = shareOfJobsBelow("medianAnnual", amount);
  return { heading: r.heading, body: `${r.body} Weighted by employment, about ${share}% of the ${formatEmployment(TOTAL_EMPLOYMENT)} U.S. jobs in the ${occupations.length} occupations we track have a median salary below ${money0.format(amount)}.` };
}

function salaryPositionBase(amount: number): { heading: string; body: string } {
  const label = money0.format(amount);
  const vsMedian = amount / OES.medianAnnual;
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  if (amount < OES.p25Annual) {
    return {
      heading: `Where ${label} a year sits among U.S. salaries`,
      body: `${label} a year is below the 25th-percentile annual wage for all U.S. occupations (${money0.format(OES.p25Annual)} in the BLS ${OES.release} survey) and about ${pct(vsMedian)} of the national median of ${money0.format(OES.medianAnnual)}. Roughly three in four full-time workers earn more. At this level federal income tax is modest, so most of the gap between gross and net pay in the table below comes from Social Security and Medicare rather than income tax.`,
    };
  }
  if (amount < OES.medianAnnual) {
    return {
      heading: `Where ${label} a year sits among U.S. salaries`,
      body: `${label} a year lands between the 25th percentile (${money0.format(OES.p25Annual)}) and the national median (${money0.format(OES.medianAnnual)}) for all U.S. occupations in the BLS ${OES.release} survey — about ${money0.format(OES.medianAnnual - amount)} short of what the typical full-time worker earns. It is a common salary for entry-level office, healthcare-support and skilled-trade roles, several of which are listed below.`,
    };
  }
  if (amount < OES.p75Annual) {
    return {
      heading: `Where ${label} a year sits among U.S. salaries`,
      body: `${label} a year is above the national median of ${money0.format(OES.medianAnnual)} (BLS ${OES.release}) — about ${pct(vsMedian)} of a typical salary — but below the 75th percentile of ${money0.format(OES.p75Annual)}. More than half of American workers earn less than this, and it is the range where a single filer's marginal federal rate moves from 12% to 22%, so each additional dollar of raise is taxed noticeably harder than at lower salaries.`,
    };
  }
  if (amount < 150000) {
    return {
      heading: `Where ${label} a year sits among U.S. salaries`,
      body: `At ${label} a year you are in the top quarter of U.S. earners: the 75th-percentile annual wage across all occupations is ${money0.format(OES.p75Annual)} in the BLS ${OES.release} survey, and ${label} is ${pct(vsMedian)} of the national median. Salaries at this level are typical of nurses, engineers, accountants, managers and IT specialists, and most of them sit in the 22% or 24% federal bracket for a single filer.`,
    };
  }
  return {
    heading: `Where ${label} a year sits among U.S. salaries`,
    body: `${label} a year is ${vsMedian.toFixed(1)}× the national median salary of ${money0.format(OES.medianAnnual)} and far above the 75th percentile of ${money0.format(OES.p75Annual)} (BLS ${OES.release}). Incomes like this are typical of physicians, attorneys, executives and senior technology roles. Two things change at this level: wages above $184,500 stop paying the 6.2% Social Security tax in 2026, and wages above $200,000 (single) pick up the 0.9% Additional Medicare Tax — both are reflected in the state table below.`,
  };
}

/**
 * After-tax figures for an hourly rate, run through the real withholding engine
 * for every supported state.
 *
 * The page's primary query is "$N an hour is how much a year after taxes", so we
 * need one headline net number plus the month / biweekly / week splits. We use the
 * median state as the headline (a defensible "typical" figure) and carry the
 * no-tax high end and the worst state so the copy can show the spread.
 */
export function afterTaxHourly(rate: number) {
  const gross = rate * 2080;
  const rows = locations
    .map(loc => ({
      name: loc.name,
      slug: loc.slug,
      abbr: loc.short,
      noTax: loc.noTax ?? false,
      net: calculatePaycheck({ grossAnnual: gross, frequency: "biweekly", status: "single", state: loc.short as SupportedState }).netAnnual,
    }))
    .sort((a, b) => b.net - a.net);

  const best = rows[0];
  const worst = rows[rows.length - 1];
  const median = rows[Math.floor(rows.length / 2)];
  const texas = rows.find(r => r.abbr === "TX") ?? best;

  const split = (net: number) => ({
    year: Math.round(net),
    month: Math.round(net / 12),
    biweekly: Math.round(net / 26),
    week: Math.round(net / 52),
    day: Math.round(net / 260),
    hour: Math.round((net / 2080) * 100) / 100,
  });

  const typical = split(median.net);
  const noTax = split(texas.net);
  const keepPct = Math.round((median.net / gross) * 1000) / 10;

  return {
    gross,
    grossSplit: {
      year: gross,
      month: Math.round(gross / 12),
      biweekly: rate * 80,
      week: rate * 40,
      day: rate * 8,
      hour: rate,
    },
    typical,
    noTax,
    keepPct,
    taxedAwayPct: Math.round((100 - keepPct) * 10) / 10,
    medianState: median.name,
    noTaxState: texas.name,
    bestState: best.name,
    bestNet: Math.round(best.net),
    worstState: worst.name,
    worstNet: Math.round(worst.net),
    spread: Math.round(best.net - worst.net),
    stateCount: rows.length,
  };
}

export type AfterTaxHourly = ReturnType<typeof afterTaxHourly>;

/** Overtime worked example for an hourly rate, run through the Texas (no state tax) engine so the tax effect is real. */
export function overtimeExample(rate: number) {
  const base = rate * 2080;
  const otHours = 5;
  const otRate = rate * 1.5;
  const extraGross = otRate * otHours * 52;
  const before = calculatePaycheck({ grossAnnual: base, frequency: "biweekly", status: "single", state: "TX" });
  const after = calculatePaycheck({ grossAnnual: base + extraGross, frequency: "biweekly", status: "single", state: "TX" });
  const extraNet = after.netAnnual - before.netAnnual;
  return {
    otRate: money2.format(otRate),
    doubleRate: money2.format(rate * 2),
    otHours,
    extraGross: money0.format(Math.round(extraGross)),
    extraNet: money0.format(Math.round(extraNet)),
    keepRate: Math.round((extraNet / extraGross) * 100),
    extraBiweekly: money0.format(Math.round(extraGross / 26)),
    extraNetBiweekly: money0.format(Math.round(extraNet / 26)),
  };
}

/** What a $1,000 raise (and a $5,000 raise) actually adds to take-home pay at this salary, Texas engine. */
export function raiseExample(amount: number) {
  const base = calculatePaycheck({ grossAnnual: amount, frequency: "biweekly", status: "single", state: "TX" });
  const plus1k = calculatePaycheck({ grossAnnual: amount + 1000, frequency: "biweekly", status: "single", state: "TX" });
  const plus5k = calculatePaycheck({ grossAnnual: amount + 5000, frequency: "biweekly", status: "single", state: "TX" });
  const keep1k = plus1k.netAnnual - base.netAnnual;
  const keep5k = plus5k.netAnnual - base.netAnnual;
  return {
    keep1k: money0.format(Math.round(keep1k)),
    keep1kPct: Math.round((keep1k / 1000) * 100),
    keep5k: money0.format(Math.round(keep5k)),
    keep5kBiweekly: money0.format(Math.round(keep5k / 26)),
    federalOnBase: money0.format(Math.round(base.federal)),
    ficaOnBase: money0.format(Math.round(base.socialSecurity + base.medicare)),
  };
}

export type FaqItem = { q: string; a: string };

/** Bucket-specific FAQs for hourly pages — three extra questions that differ by wage band. */
export function hourlyBucketFaqs(rate: number): FaqItem[] {
  const monthly = rate * 2080 / 12;
  const rent = money0.format(Math.round(monthly * 0.3));
  const ot = overtimeExample(rate);
  if (rate < OES.p25Hourly) {
    return [
      { q: `Is $${rate} an hour a living wage?`, a: `It depends heavily on where you live and whether you have dependents. $${rate} an hour is ${money0.format(Math.round(monthly))} a month before taxes; the common 30%-of-income rule puts affordable rent at about ${rent} a month, which is below the median one-bedroom rent in most U.S. metro areas. In lower-cost regions and for a single person it can cover basics; in high-cost cities it usually does not.` },
      { q: `How much rent can I afford on $${rate} an hour?`, a: `Using the 30% guideline, about ${rent} a month on ${money0.format(Math.round(monthly))} of gross monthly income. Many landlords screen for income of 2.5–3× rent, which caps you at roughly ${money0.format(Math.round(monthly / 3))}–${money0.format(Math.round(monthly / 2.5))}.` },
      { q: `How much is overtime at $${rate} an hour?`, a: `Time-and-a-half at $${rate} an hour is ${ot.otRate} an hour. Five hours of overtime a week adds ${ot.extraGross} a year in gross pay, of which you keep about ${ot.extraNet} after federal tax, Social Security and Medicare in a no-income-tax state.` },
    ];
  }
  if (rate < OES.p75Hourly) {
    return [
      { q: `How much is time-and-a-half at $${rate} an hour?`, a: `Time-and-a-half is ${ot.otRate} an hour and double time is ${ot.doubleRate}. Working ${ot.otHours} overtime hours a week for a year adds ${ot.extraGross} gross, or about ${ot.extraNet} net (${ot.keepRate}% kept) in a state with no income tax.` },
      { q: `How much rent can I afford on $${rate} an hour?`, a: `On ${money0.format(Math.round(monthly))} a month gross, the 30% rule suggests about ${rent} a month for rent. Lenders and landlords typically use a similar ceiling, so ${rent} is a reasonable budget line before utilities.` },
      { q: `Is $${rate} an hour a good wage?`, a: `$${rate} an hour is ${rate >= OES.medianHourly ? "above" : "slightly below"} the U.S. median wage of ${money2.format(OES.medianHourly)} (BLS ${OES.release}). Whether it feels good depends on your state's cost of living — the state table above shows how much of it you actually keep.` },
    ];
  }
  return [
    { q: `Is $${rate} an hour better as W-2 or 1099?`, a: `At $${rate} an hour on a W-2, your employer pays half of your Social Security and Medicare (7.65% of wages). As a 1099 contractor you pay both halves — 15.3% self-employment tax — plus you lose employer benefits, so a contractor rate typically needs to be 25–35% higher than $${rate} to match a W-2 offer.` },
    { q: `How much is overtime at $${rate} an hour?`, a: `Time-and-a-half is ${ot.otRate} an hour. Note that many salaried and professional roles paid at this level are exempt from overtime under the FLSA; if you are hourly and non-exempt, ${ot.otHours} extra hours a week is worth ${ot.extraGross} a year gross.` },
    { q: `Does $${rate} an hour hit the Social Security wage base?`, a: `${rate * 2080 > 184500 ? `Yes. At 40 hours a week $${rate} an hour is ${money0.format(rate * 2080)} a year, above the 2026 wage base of $184,500, so the 6.2% Social Security tax stops partway through the year and your later paychecks are larger.` : `Not at 40 hours a week: $${rate} an hour is ${money0.format(rate * 2080)} a year, below the 2026 wage base of $184,500, so Social Security is withheld on every paycheck.`}` },
  ];
}

/**
 * Question-style FAQs with real after-tax figures, one question per phrasing
 * people type ("how much is $35 an hour monthly after taxes", "$35 an hour is
 * how much a month after taxes"). Single filer, standard W-4, biweekly pay.
 */
export function hourlyQuestionFaqs(rate: number): FaqItem[] {
  const at = afterTaxHourly(rate);
  const d = `$${rate}`;
  const m = (n: number) => money0.format(n);
  return [
    { q: `${d} an hour is how much a month after taxes?`, a: `About ${m(at.typical.month)} a month after taxes, from ${m(at.grossSplit.month)} gross at 40 hours a week. That is the median across ${LOCATION_SCOPE} (${at.medianState}); with no state income tax (${at.noTaxState}) it is about ${m(at.noTax.month)}.` },
    { q: `How much is ${d} an hour monthly after taxes?`, a: `Monthly, ${d} an hour comes to ${m(at.typical.month)} after taxes in a typical state and ${m(at.noTax.month)} in a state with no income tax, on ${m(at.grossSplit.month)} of gross monthly pay. Federal income tax, 6.2% Social Security and 1.45% Medicare are already taken out.` },
    { q: `${d} an hour is how much a week after taxes?`, a: `About ${m(at.typical.week)} a week after taxes on ${m(at.grossSplit.week)} gross for 40 hours, or ${m(at.noTax.week)} with no state income tax. That is an effective $${at.typical.hour.toFixed(2)} an hour after tax.` },
    { q: `${d} an hour is how much a year after taxes?`, a: `About ${m(at.typical.year)} a year after taxes on ${m(at.gross)} gross, so you keep roughly ${at.keepPct}%. With no state income tax the figure is about ${m(at.noTax.year)}.` },
  ];
}

/**
 * Conversational and gross-pay phrasings from GSC ("if i make 21 an hour how much
 * is that a month", "gross monthly income for 21 an hour", "21*2080",
 * "21 an hour is how much every two weeks", "21 an hour part time").
 */
export function hourlyPhrasingFaqs(rate: number): FaqItem[] {
  const at = afterTaxHourly(rate);
  const d = `$${rate}`;
  const m = (n: number) => money0.format(n);
  const g = at.grossSplit;
  const pt = (hrs: number) => m(Math.round(rate * hrs * 52 / 12));
  return [
    { q: `If I make ${d} an hour, how much is that a month?`, a: `If you make ${d} an hour and work 40 hours a week, that is ${m(g.month)} a month before taxes (${d} × 2,080 hours ÷ 12) and about ${m(at.typical.month)} a month after taxes in a typical state, or ${m(at.noTax.month)} in a state with no income tax.` },
    { q: `${rate} dollars an hour is how much a month?`, a: `${rate} dollars an hour is ${m(g.month)} a month in gross pay at full time. Weekly that is ${m(g.week)}, and over a year ${m(g.year)}. After federal tax, Social Security, Medicare and a typical state's tax, the monthly amount is about ${m(at.typical.month)}.` },
    { q: `What is the gross monthly income for ${d} an hour?`, a: `The gross monthly income for ${d} an hour is ${m(g.month)} at 40 hours a week. This is the figure landlords and lenders ask for, since it is before any taxes or deductions. Your gross annual income is ${m(g.year)}.` },
    { q: `How much is ${d} an hour 40 hours a week?`, a: `${d} an hour for 40 hours a week is ${m(g.week)} a week, ${m(g.biweekly)} every two weeks, ${m(g.month)} a month and ${m(g.year)} a year before taxes. After taxes, 40 hours a week at ${d} an hour pays about ${m(at.typical.week)} a week, or ${m(at.noTax.week)} with no state income tax.` },
    { q: `${d} an hour is how much a week?`, a: `${d} an hour is ${m(g.week)} a week before taxes for 40 hours, or ${m(rate * 35)} for 35 hours. Weekly take-home pay is about ${m(at.typical.week)} after taxes. One 8-hour day at ${d} an hour is ${m(g.day)} gross.` },
    { q: `${d} an hour is how much every two weeks?`, a: `Every two weeks (80 hours), ${d} an hour is ${m(g.biweekly)} gross. After taxes each biweekly paycheck is about ${m(at.typical.biweekly)} in a typical state and ${m(at.noTax.biweekly)} in a state with no income tax.` },
    { q: `What is ${rate} × 2080?`, a: `${rate} × 2,080 = ${m(g.year)}. The 2,080 is the number of hours in a full-time work year (40 hours × 52 weeks), so ${rate} × 2080 is the gross annual income for ${d} an hour.` },
    { q: `${d} an hour part time is how much a month?`, a: `Part time, ${d} an hour is about ${pt(30)} a month at 30 hours a week, ${pt(25)} at 25 hours and ${pt(20)} at 20 hours, before taxes. At 35 hours a week it is ${pt(35)} a month.` },
    { q: `How much is ${d} an hour after taxes in Texas?`, a: `In Texas, which has no state income tax, ${d} an hour is about ${m(at.noTax.year)} a year after taxes, ${m(at.noTax.month)} a month, ${m(at.noTax.biweekly)} every two weeks and ${m(at.noTax.week)} a week. Single filer, standard W-4, 40 hours a week.` },
  ];
}

/** Question-style FAQs for salary pages: per week / per month, before and after tax. */
export function salaryQuestionFaqs(amount: number): FaqItem[] {
  const at = afterTaxHourly(amount / 2080);
  const label = money0.format(amount);
  const m = (n: number) => money0.format(n);
  return [
    { q: `How much per week is ${label} a year?`, a: `${label} a year is ${m(at.grossSplit.week)} per week before taxes (${label} ÷ 52). After taxes it is about ${m(at.typical.week)} a week in a typical state (${at.medianState}) and ${m(at.noTax.week)} with no state income tax (${at.noTaxState}).` },
    { q: `${label} a year is how much per week after taxes?`, a: `About ${m(at.typical.week)} per week after federal income tax, Social Security, Medicare and a typical state's tax, from ${m(at.grossSplit.week)} gross. In a no-income-tax state it is about ${m(at.noTax.week)}.` },
    { q: `How much is ${label} a year monthly after taxes?`, a: `About ${m(at.typical.month)} a month after taxes, from ${m(at.grossSplit.month)} gross. With no state income tax it is about ${m(at.noTax.month)} a month. Single filer, standard W-4, no pre-tax deductions.` },
    { q: `${label} a year is how much biweekly after taxes?`, a: `Each of the 26 biweekly paychecks is ${m(at.grossSplit.biweekly)} gross and about ${m(at.typical.biweekly)} after taxes in a typical state, or ${m(at.noTax.biweekly)} with no state income tax.` },
  ];
}

/** Bucket-specific FAQs for salary pages. */
export function salaryBucketFaqs(amount: number): FaqItem[] {
  const label = money0.format(amount);
  const monthly = amount / 12;
  const rent = money0.format(Math.round(monthly * 0.3));
  const r = raiseExample(amount);
  if (amount < OES.p25Annual) {
    return [
      { q: `How much rent can I afford on ${label} a year?`, a: `The 30% rule puts affordable rent at about ${rent} a month on ${money0.format(Math.round(monthly))} of gross monthly income. Landlords often require income of 2.5–3× rent, which caps you at roughly ${money0.format(Math.round(monthly / 3))}–${money0.format(Math.round(monthly / 2.5))}.` },
      { q: `Is ${label} a year a living wage?`, a: `${label} is below the 25th-percentile U.S. salary (${money0.format(OES.p25Annual)}, BLS ${OES.release}). For a single person in a lower-cost region it can cover essentials; for a household or a high-cost metro it generally falls short of most living-wage estimates.` },
      { q: `How much of a $1,000 raise do I keep at ${label}?`, a: `About ${r.keep1k} (${r.keep1kPct}%). At this income the federal rate is low, so most of what comes out of a raise is Social Security and Medicare, not income tax.` },
    ];
  }
  if (amount < OES.p75Annual) {
    return [
      { q: `How much of a $1,000 raise do I keep at ${label}?`, a: `About ${r.keep1k}, or ${r.keep1kPct}%, in a state with no income tax. A $5,000 raise would add roughly ${r.keep5k} a year — ${r.keep5kBiweekly} per biweekly paycheck.` },
      { q: `How much house can I afford on ${label} a year?`, a: `A common guideline caps total housing costs at 28% of gross income — about ${money0.format(Math.round(monthly * 0.28))} a month on ${label}. Depending on rates and your down payment, that supports a mortgage in the ${money0.format(Math.round(amount * 2.5))}–${money0.format(Math.round(amount * 3.5))} range.` },
      { q: `Is ${label} a good salary?`, a: `${label} is ${amount >= OES.medianAnnual ? "above" : "slightly below"} the U.S. median annual wage of ${money0.format(OES.medianAnnual)} (BLS ${OES.release}). Whether it feels good depends on your state — the table above shows the after-tax difference, which can exceed ${money0.format(Math.round(amount * 0.08))} a year between the highest- and lowest-tax states.` },
    ];
  }
  return [
    { q: `How much of a $1,000 raise do I keep at ${label}?`, a: `About ${r.keep1k} (${r.keep1kPct}%) in a state with no income tax; in California or New York, expect to keep 5–10 points less. On ${label} you already pay roughly ${r.federalOnBase} in federal income tax and ${r.ficaOnBase} in Social Security and Medicare.` },
    { q: `Does ${label} a year hit the Social Security wage base?`, a: `${amount > 184500 ? `Yes — wages above $184,500 in 2026 are not subject to the 6.2% Social Security tax, so your paychecks get larger once you cross that mark during the year.` : `Not quite: ${label} is below the 2026 wage base of $184,500, so Social Security is withheld on every dollar.`}` },
    { q: `How much should I contribute to a 401(k) on ${label}?`, a: `The 2026 employee limit is $24,500. Contributing 10% (${money0.format(Math.round(amount * 0.1))}) reduces federal withholding by roughly ${money0.format(Math.round(amount * 0.1 * 0.24))} a year at a 24% marginal rate — use the calculator's 401(k) field to see the exact paycheck effect.` },
  ];
}

export function formatEmployment(n: number) {
  return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${int.format(Math.round(n / 1000))}K`;
}
