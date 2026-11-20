// Run: npx tsx scripts/generate-pay-tool-charts.ts
// Writes the diagrams for /net-pay-calculator, /hourly-wage-calculator and /estimated-tax-calculator
// from the same engines the pages use, so the pictures cannot drift from the copy.
import { mkdirSync, writeFileSync } from "node:fs";
import { calculatePaycheck } from "../app/lib/payroll";
import { estimatedTax, type EstimatedTaxInput } from "../app/lib/estimatedTax";

const OUT = "public/images/pay-tools";
const YEAR = 2026;
const STYLE = `<style>.h{font:700 17px Arial,Helvetica,sans-serif;fill:#1c2333}.s{font:13px Arial,Helvetica,sans-serif;fill:#5f6b7a}.cap{font:700 13px Arial,Helvetica,sans-serif;fill:#1c2333}.m{font:12px Arial,Helvetica,sans-serif;fill:#5f6b7a}.w{font:700 13px Arial,Helvetica,sans-serif;fill:#fff}.v{font:700 13px Arial,Helvetica,sans-serif;fill:#1c2333}</style>`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money2 = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function frame(title: string, desc: string, heading: string, sub: string, body: string, height = 380) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${height}" viewBox="0 0 880 ${height}" role="img" aria-labelledby="t d">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  ${STYLE}
  <rect width="880" height="${height}" fill="#f7f8fa" rx="12"/>
  <text x="440" y="36" text-anchor="middle" class="h">${esc(heading)}</text>
  <text x="440" y="59" text-anchor="middle" class="s">${esc(sub)}</text>
${body}
</svg>
`;
}

/** Shared with the net pay page's worked example. */
export const NET_PAY_EXAMPLE = { gross: 65000, state: "IL" as const, retirementPercent: 5 };

export function netPaySvg() {
  const ex = calculatePaycheck({ grossAnnual: NET_PAY_EXAMPLE.gross, frequency: "biweekly", status: "single", state: NET_PAY_EXAMPLE.state, retirementPercent: NET_PAY_EXAMPLE.retirementPercent });
  const per = (n: number) => n / ex.periods;
  const parts = [
    { label: "Net pay", value: per(ex.netAnnual), color: "#1f9d6b" },
    { label: "Federal income tax", value: per(ex.federal), color: "#3d5af1" },
    { label: "Social Security + Medicare", value: per(ex.socialSecurity + ex.medicare), color: "#6b7fd7" },
    { label: "Illinois income tax", value: per(ex.stateIncomeTax), color: "#c9741a" },
    { label: "401(k), 5%", value: per(ex.preTaxAnnual), color: "#9aa7b4" },
  ];
  const gross = per(ex.grossAnnual);
  const x0 = 60, full = 760;
  let x = x0;
  let bar = "";
  parts.forEach(p => {
    const w = (p.value / gross) * full;
    bar += `  <rect x="${x.toFixed(1)}" y="96" width="${w.toFixed(1)}" height="56" fill="${p.color}"/>\n`;
    if (w > 70) bar += `  <text x="${(x + w / 2).toFixed(1)}" y="129" text-anchor="middle" class="w">${money2(p.value)}</text>\n`;
    x += w;
  });
  const legend = parts
    .map((p, i) => {
      const lx = 90 + (i % 3) * 250;
      const ly = 196 + Math.floor(i / 3) * 34;
      return `  <rect x="${lx}" y="${ly - 12}" width="14" height="14" fill="${p.color}" rx="3"/>
  <text x="${lx + 22}" y="${ly}" class="cap">${esc(p.label)}</text>
  <text x="${lx + 22}" y="${ly + 16}" class="m">${money2(p.value)} · ${((p.value / gross) * 100).toFixed(1)}%</text>`;
    })
    .join("\n");
  const body = `${bar}${legend}
  <text x="440" y="300" text-anchor="middle" class="v">Gross ${money2(gross)} − deductions and taxes = net pay ${money2(per(ex.netAnnual))}</text>
  <text x="440" y="324" text-anchor="middle" class="m">Single filer, biweekly, ${YEAR} IRS Publication 15-T percentage method and Illinois 4.95% withholding</text>`;
  return frame(
    `Net pay calculator example: where a ${money(NET_PAY_EXAMPLE.gross)} Illinois biweekly paycheck goes in ${YEAR}`,
    `Of ${money2(gross)} gross pay, ${money2(per(ex.netAnnual))} is net pay after federal income tax, Social Security, Medicare, Illinois income tax and a 5% 401(k) contribution.`,
    `Gross to net pay: one ${money(NET_PAY_EXAMPLE.gross)} paycheck in Illinois`,
    "Every dollar of gross pay, split into net pay, taxes and pre-tax deductions",
    body,
    350,
  );
}

export const HOURLY_CHART_RATES = [15, 20, 25, 30, 40, 50, 75];

export function hourlyWageSvg() {
  const rows = HOURLY_CHART_RATES.map(rate => {
    const annual = rate * 2080;
    const net = calculatePaycheck({ grossAnnual: annual, frequency: "biweekly", status: "single", state: "TX" }).netAnnual;
    return { rate, annual, net };
  });
  const max = 220000;
  const x0 = 120, w = 640;
  const X = (v: number) => (v / max) * w;
  const body = rows
    .map((r, i) => {
      const y = 92 + i * 36;
      return `  <text x="${x0 - 12}" y="${y + 18}" text-anchor="end" class="cap">$${r.rate}/hour</text>
  <rect x="${x0}" y="${y}" width="${X(r.annual).toFixed(1)}" height="26" fill="#c9d3dd" rx="4"/>
  <rect x="${x0}" y="${y}" width="${X(r.net).toFixed(1)}" height="26" fill="#3d5af1" rx="4"/>
  <text x="${(x0 + X(r.annual) + 8).toFixed(1)}" y="${y + 18}" class="v">${money(r.annual)} <tspan class="m">(${money(r.net)} after tax)</tspan></text>`;
    })
    .join("\n");
  const legendY = 92 + rows.length * 36 + 22;
  const legend = `  <rect x="${x0}" y="${legendY - 12}" width="14" height="14" fill="#3d5af1" rx="3"/><text x="${x0 + 22}" y="${legendY}" class="m">After federal tax and FICA, single filer, no state income tax</text>
  <rect x="${x0 + 420}" y="${legendY - 12}" width="14" height="14" fill="#c9d3dd" rx="3"/><text x="${x0 + 442}" y="${legendY}" class="m">Gross annual salary</text>`;
  return frame(
    `Hourly wage to annual salary chart, ${YEAR}: $15 to $75 an hour at 40 hours a week`,
    `At 2,080 hours a year, ${rows.map(r => `$${r.rate} an hour is ${money(r.annual)}`).join(", ")}. The darker bar shows pay after federal income tax and FICA.`,
    "Hourly wage to annual salary",
    "Hourly wage × 40 hours × 52 weeks = 2,080 paid hours a year",
    `${body}\n${legend}`,
    legendY + 24,
  );
}

export const EST_CHART_PROFITS = [30000, 50000, 75000, 100000, 150000, 200000];

export function estimatedTaxSvg() {
  const base: EstimatedTaxInput = { status: "single", selfEmployment: 0, wages: 0, otherIncome: 0, withholding: 0, credits: 0, priorYearTax: null, priorYearHighIncome: false, qbi: true, paidSoFar: 0 };
  const rows = EST_CHART_PROFITS.map(p => ({ profit: p, r: estimatedTax({ ...base, selfEmployment: p }) }));
  const max = 60000;
  const x0 = 120, w = 600;
  const X = (v: number) => (v / max) * w;
  const body = rows
    .map(({ profit, r }, i) => {
      const y = 92 + i * 40;
      const incomeW = X(r.totalTax - r.seTax);
      return `  <text x="${x0 - 12}" y="${y + 19}" text-anchor="end" class="cap">${money(profit)}</text>
  <rect x="${x0}" y="${y}" width="${X(r.seTax).toFixed(1)}" height="28" fill="#c9741a" rx="4"/>
  <rect x="${(x0 + X(r.seTax)).toFixed(1)}" y="${y}" width="${incomeW.toFixed(1)}" height="28" fill="#3d5af1" rx="4"/>
  <text x="${(x0 + X(r.totalTax) + 8).toFixed(1)}" y="${y + 19}" class="v">${money(r.totalTax)} <tspan class="m">· ${money(r.quarterlyPayment)} a quarter</tspan></text>`;
    })
    .join("\n");
  const legendY = 92 + rows.length * 40 + 20;
  const legend = `  <rect x="${x0}" y="${legendY - 12}" width="14" height="14" fill="#c9741a" rx="3"/><text x="${x0 + 22}" y="${legendY}" class="m">Self-employment tax (15.3%)</text>
  <rect x="${x0 + 250}" y="${legendY - 12}" width="14" height="14" fill="#3d5af1" rx="3"/><text x="${x0 + 272}" y="${legendY}" class="m">Federal income tax</text>
  <text x="440" y="${legendY + 30}" text-anchor="middle" class="m">Single filer, self-employment income only, standard deduction and QBI deduction, paying 90% of the ${YEAR} tax</text>`;
  return frame(
    `${YEAR} estimated tax by self-employment profit, single filer`,
    `Total ${YEAR} federal tax and quarterly estimated payment for net profit of ${rows.map(({ profit, r }) => `${money(profit)} (${money(r.totalTax)}, ${money(r.quarterlyPayment)} a quarter)`).join(", ")}.`,
    `Estimated tax calculator: ${YEAR} tax and quarterly payment by profit`,
    "Self-employment tax takes more than income tax at every one of these profit levels",
    `${body}\n${legend}`,
    legendY + 50,
  );
}

if (process.argv[1]?.endsWith("generate-pay-tool-charts.ts")) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/net-pay-gross-to-net.svg`, netPaySvg());
  writeFileSync(`${OUT}/hourly-wage-to-salary.svg`, hourlyWageSvg());
  writeFileSync(`${OUT}/estimated-tax-by-profit.svg`, estimatedTaxSvg());
  console.log(`wrote 3 charts to ${OUT}`);
}
