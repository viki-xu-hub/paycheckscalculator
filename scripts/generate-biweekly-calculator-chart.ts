// Generates the by-state image on /biweekly-paycheck-calculator.
// Run: npx tsx scripts/generate-biweekly-calculator-chart.ts   (writes public/images/biweekly-pay/)
// Figures come from app/lib/biweeklyCalculator.ts (payroll engine), so rerun after a tax-table update;
// tests/biweekly-calculator.test.ts fails when the image no longer matches the engine.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cents, dollars } from "../app/lib/biweeklyPay";
import { CALC_STATE_IMAGE, CALC_STATE_IMAGE_SIZE, MEDIAN_ANNUAL, medianStateSummary } from "../app/lib/biweeklyCalculator";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const FONT = "Arial,Helvetica,sans-serif";
// Same palette as scripts/generate-biweekly-pay-charts.ts.
const C = { surface: "#f6f9fc", net: "#1769aa", state: "#8f62c9", ink: "#122a3d", body: "#3d5466", muted: "#5f7485", faint: "#8595a5", grid: "#dfe7ee" };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (x: number, y: number, s: string, o: { size?: number; weight?: number; fill?: string; anchor?: string; serif?: boolean } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? "start"}" font-family="${o.serif ? "Georgia,serif" : FONT}" font-size="${o.size ?? 14}" font-weight="${o.weight ?? 400}" fill="${o.fill ?? C.ink}">${esc(s)}</text>`;

export function calculatorChartSvg() {
  const s = medianStateSummary();
  const { width: W, height: H } = CALC_STATE_IMAGE_SIZE;
  const pick = (short: string) => s.rows.find(r => r.short === short);
  const biggestPremium = [...s.premiumOnly].sort((a, b) => b.premiums - a.premiums)[0];
  const chosen = [biggestPremium, s.typical, pick("CA"), pick("NY"), ...s.rows.slice(-3)].filter((r, i, all): r is NonNullable<typeof r> => !!r && all.findIndex(o => o?.short === r.short) === i);
  const rows = [
    { name: `Texas + ${s.noTax.length - 1} no-tax states`, net: s.topNet, state: 0 },
    ...chosen.map(r => ({ name: r === s.typical ? `${r.name} (middle)` : r.short === "NY" ? "New York State" : r.name, net: r.net, state: s.topNet - r.net })),
  ];

  const left = 230;
  const barMax = W - left - 230;
  const top = 128;
  const rowH = 42;
  const min = s.lowest.net * 0.94; // bars start here so the state slices are visible
  const scale = (v: number) => ((v - min) / (s.topNet - min)) * barMax;
  const body: string[] = [];
  body.push(`<rect x="32" y="92" width="12" height="12" rx="2" fill="${C.net}"/>`, text(50, 103, "Take-home per check", { size: 13, fill: C.body }));
  body.push(`<rect x="210" y="92" width="12" height="12" rx="2" fill="${C.state}"/>`, text(228, 103, "State and local tax and payroll premiums", { size: 13, fill: C.body }));
  rows.forEach((row, i) => {
    const y = top + i * rowH;
    const netW = scale(row.net);
    const totalW = scale(s.topNet);
    body.push(text(left - 12, y + 18, row.name, { size: 14, anchor: "end", fill: C.body, weight: i === 0 ? 700 : 400 }));
    body.push(`<rect x="${left}" y="${y}" width="${netW.toFixed(1)}" height="24" fill="${C.net}"/>`);
    if (row.state > 0) body.push(`<rect x="${(left + netW + 2).toFixed(1)}" y="${y}" width="${Math.max(2, totalW - netW - 2).toFixed(1)}" height="24" rx="3" fill="${C.state}"/>`);
    body.push(text(left + totalW + 12, y + 18, cents(row.net), { size: 14, weight: 700 }));
    if (row.state > 0) body.push(text(left + totalW + 92, y + 18, `−${cents(row.state)}`, { size: 13, fill: C.muted }));
  });
  const title = `Biweekly paycheck calculator results by state on ${dollars(MEDIAN_ANNUAL)} a year`;
  const desc = `Take-home per biweekly check on the ${dollars(MEDIAN_ANNUAL)} median full-time salary: ${cents(s.topNet)} in Texas and the other no-tax states, ${cents(s.typical.net)} in ${s.typical.name}, ${cents(s.lowest.net)} in ${s.lowest.name}.`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">`,
    `<title id="t">${esc(title)}</title>`,
    `<desc id="d">${esc(desc)}</desc>`,
    `<rect width="${W}" height="${H}" rx="16" fill="${C.surface}"/>`,
    text(32, 44, `Same ${dollars(s.gross)} biweekly check, different states`, { size: 25, weight: 700, serif: true }),
    text(32, 70, `${dollars(MEDIAN_ANNUAL)} a year (BLS median full-time pay), take-home per check after all taxes`, { fill: C.muted }),
    `<line x1="${left}" y1="${top - 8}" x2="${left}" y2="${top + rowH * rows.length - 10}" stroke="${C.grid}"/>`,
    ...body,
    text(left, top + rowH * rows.length + 8, `Bars start at ${dollars(min)}`, { size: 12, fill: C.faint }),
    text(32, H - 16, "paycheckscalculator.org · Single filer, standard W-4, no pre-tax deductions, 2026 withholding tables", { size: 12, fill: C.faint }),
    "</svg>",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(ROOT, "public", CALC_STATE_IMAGE), calculatorChartSvg() + "\n");
  console.log(`wrote ${CALC_STATE_IMAGE}`);
}
