// Run: npx tsx scripts/generate-tax-2026-charts.ts
// Writes the diagrams for /capital-gains-tax-rate-2026, /standard-deduction-2026 and /tax-table-2026
// from the same tax functions the pages use, so the pictures cannot drift from the copy.
import { writeFileSync } from "node:fs";
import { money, money2, statusByKey, taxTableRow, type FilingStatusKey } from "../app/lib/qualifiedDividends";
import { YEAR, capitalGainsTax, standardDeduction } from "../app/lib/taxYear2026";

const OUT = "public/images/tax-worksheets";
const STYLE = `<style>.h{font:700 17px Arial,Helvetica,sans-serif;fill:#1c2333}.s{font:13px Arial,Helvetica,sans-serif;fill:#5f6b7a}.cap{font:700 13px Arial,Helvetica,sans-serif;fill:#1c2333}.m{font:12px Arial,Helvetica,sans-serif;fill:#5f6b7a}.w{font:700 13px Arial,Helvetica,sans-serif;fill:#fff}.v{font:700 13px Arial,Helvetica,sans-serif;fill:#1c2333}</style>`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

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

export const CG_EXAMPLE = { ordinary: 40000, gain: 20000 };

export function capitalGainsSvg() {
  const single = statusByKey.single;
  const { ordinary, gain } = CG_EXAMPLE;
  const r = capitalGainsTax(ordinary, 0, gain, single);
  const shortTerm = capitalGainsTax(ordinary, gain, 0, single);
  const max = 70000;
  const x0 = 90;
  const w = 700;
  const X = (v: number) => x0 + (v / max) * w;
  const limit = single.zeroRateMax;
  const body = `  <text x="${x0}" y="108" class="cap">Wages, after the standard deduction</text>
  <rect x="${X(0)}" y="118" width="${X(ordinary) - X(0)}" height="46" fill="#9aa7b4" rx="4"/>
  <text x="${(X(0) + X(ordinary)) / 2}" y="146" text-anchor="middle" class="w">${money(ordinary)} taxed at ordinary rates</text>
  <text x="${X(ordinary) - 12}" y="238" text-anchor="end" class="cap">Long-term gain, stacked on top →</text>
  <rect x="${X(ordinary)}" y="210" width="${X(ordinary + r.atZero) - X(ordinary)}" height="46" fill="#1f9d6b" rx="4"/>
  <text x="${(X(ordinary) + X(ordinary + r.atZero)) / 2}" y="232" text-anchor="middle" class="w">${money(r.atZero)}</text>
  <text x="${(X(ordinary) + X(ordinary + r.atZero)) / 2}" y="248" text-anchor="middle" class="w" style="font-weight:400;font-size:11.5px">at 0%</text>
  <rect x="${X(ordinary + r.atZero)}" y="210" width="${X(ordinary + gain) - X(ordinary + r.atZero)}" height="46" fill="#3d5af1" rx="4"/>
  <text x="${(X(ordinary + r.atZero) + X(ordinary + gain)) / 2}" y="232" text-anchor="middle" class="w">${money(r.atFifteen)}</text>
  <text x="${(X(ordinary + r.atZero) + X(ordinary + gain)) / 2}" y="248" text-anchor="middle" class="w" style="font-weight:400;font-size:11.5px">at 15%</text>
  <line x1="${X(limit)}" y1="96" x2="${X(limit)}" y2="276" stroke="#c9741a" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="${X(limit)}" y="292" text-anchor="middle" class="cap" style="fill:#c9741a">0% limit ${money(limit)}</text>
  <line x1="${x0}" y1="300" x2="${x0 + w}" y2="300" stroke="#c9d3dd"/>
  ${[0, 10000, 20000, 30000, 40000, 50000, 60000, 70000].map(v => `<text x="${X(v)}" y="316" text-anchor="middle" class="m">${v === 0 ? "$0" : `$${v / 1000}k`}</text>`).join("\n  ")}
  <text x="440" y="352" text-anchor="middle" class="v">Tax on the gain: ${money2(r.gainTax)} (${r.effectiveOnGains.toFixed(1)}%) · held one year or less: ${money2(shortTerm.gainTax)}</text>`;
  return frame(
    `How a ${money(gain)} long-term capital gain is taxed in ${YEAR} for a single filer with ${money(ordinary)} of other taxable income`,
    `Wages fill the brackets first. ${money(r.atZero)} of the gain fits under the ${money(limit)} 0% limit and the remaining ${money(r.atFifteen)} is taxed at 15%, for ${money2(r.gainTax)} of tax.`,
    `Capital gains tax rate ${YEAR}: a ${money(gain)} gain, single filer`,
    "The gain sits on top of your other taxable income; only the part under the limit is taxed at 0%",
    body,
  );
}

export const SD_BARS: { label: string; key: FilingStatusKey; boxes: number }[] = [
  { label: "Single", key: "single", boxes: 0 },
  { label: "Single, 65+", key: "single", boxes: 1 },
  { label: "Head of household", key: "head", boxes: 0 },
  { label: "Head of household, 65+", key: "head", boxes: 1 },
  { label: "Married filing jointly", key: "married", boxes: 0 },
  { label: "Married jointly, both 65+", key: "married", boxes: 2 },
];

export function standardDeductionSvg() {
  const rows = SD_BARS.map(b => ({
    ...b,
    ...standardDeduction({ status: statusByKey[b.key], boxes: b.boxes, dependent: false, earnedIncome: 0 }),
  }));
  const max = 40000;
  const x0 = 250;
  const w = 520;
  const X = (v: number) => (v / max) * w;
  const body = rows
    .map((r, i) => {
      const y = 92 + i * 44;
      return `  <text x="${x0 - 14}" y="${y + 21}" text-anchor="end" class="cap">${esc(r.label)}</text>
  <rect x="${x0}" y="${y}" width="${X(r.base)}" height="30" fill="#3d5af1" rx="4"/>
  ${r.additional ? `<rect x="${x0 + X(r.base)}" y="${y}" width="${X(r.additional)}" height="30" fill="#c9741a" rx="4"/>` : ""}
  <text x="${x0 + X(r.total) + 10}" y="${y + 21}" class="v">${money(r.total)}</text>`;
    })
    .join("\n");
  const legend = `  <rect x="250" y="${92 + rows.length * 44 + 8}" width="14" height="14" fill="#3d5af1" rx="3"/>
  <text x="270" y="${92 + rows.length * 44 + 20}" class="m">Basic standard deduction</text>
  <rect x="440" y="${92 + rows.length * 44 + 8}" width="14" height="14" fill="#c9741a" rx="3"/>
  <text x="460" y="${92 + rows.length * 44 + 20}" class="m">Additional amount for age 65+</text>`;
  return frame(
    `Standard deduction ${YEAR} by filing status, with and without the age-65 addition`,
    rows.map(r => `${r.label}: ${money(r.total)}`).join("; "),
    `Standard deduction ${YEAR}`,
    "Basic amount by filing status, plus the additional amount for taxpayers 65 or older",
    `${body}\n${legend}`,
  );
}

export const TT_EXAMPLE = 53900;

export function taxTableSvg() {
  const order: FilingStatusKey[] = ["single", "married", "separate", "head"];
  const heads = ["Single", "Married jointly", "Married separately", "Head of household"];
  const mine = taxTableRow(TT_EXAMPLE, statusByKey.single)!;
  const rows = [-2, -1, 0, 1, 2].map(k => {
    const from = mine.from + k * 50;
    return { from, to: from + 50, taxes: order.map(s => taxTableRow(from, statusByKey[s])!.tax), me: k === 0 };
  });
  const cols = [92, 192, 292, 412, 542, 662];
  const header = ["At least", "But less than", ...heads];
  const body = `  <rect x="80" y="86" width="720" height="34" fill="#e4e9f0" rx="4"/>
  ${header.map((h, i) => `<text x="${cols[i] + 8}" y="108" class="cap">${esc(h)}</text>`).join("\n  ")}
  <rect x="${cols[2]}" y="120" width="120" height="${rows.length * 36}" fill="#3d5af1" fill-opacity="0.08"/>
  ${rows
    .map((r, i) => {
      const y = 120 + i * 36;
      const cells = [money(r.from), money(r.to), ...r.taxes.map(t => money(t))];
      return `${r.me ? `<rect x="80" y="${y}" width="720" height="36" fill="#3d5af1" fill-opacity="0.16"/>` : ""}
  ${cells.map((c, j) => `<text x="${cols[j] + 8}" y="${y + 23}" class="${r.me && j === 2 ? "v" : "m"}"${r.me && j === 2 ? ' style="fill:#3d5af1"' : ""}>${c}</text>`).join("")}
  <line x1="80" y1="${y + 36}" x2="800" y2="${y + 36}" stroke="#d8dee6"/>`;
    })
    .join("\n  ")}
  <text x="440" y="340" text-anchor="middle" class="v">Taxable income ${money(TT_EXAMPLE)} → row ${money(mine.from)}–${money(mine.to)} → single column → ${money(mine.tax)} of tax</text>`;
  return frame(
    `How to read the ${YEAR} Tax Table: taxable income of ${money(TT_EXAMPLE)} for a single filer`,
    `Find the row that is at least ${money(mine.from)} but less than ${money(mine.to)}, then read across to the single column: ${money(mine.tax)} of tax.`,
    `Tax table ${YEAR}: finding your row`,
    "Each row covers $50 of taxable income; read across to your filing status",
    body,
  );
}

const isMain = process.argv[1]?.endsWith("generate-tax-2026-charts.ts");
if (isMain) {
  writeFileSync(`${OUT}/capital-gains-tax-rate-2026.svg`, capitalGainsSvg());
  writeFileSync(`${OUT}/standard-deduction-2026.svg`, standardDeductionSvg());
  writeFileSync(`${OUT}/tax-table-2026.svg`, taxTableSvg());
  console.log("wrote 3 charts");
}
