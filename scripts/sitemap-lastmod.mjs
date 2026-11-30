#!/usr/bin/env node
/**
 * Writes app/data/sitemap-lastmod.json, the per-URL <lastmod> values that
 * app/sitemap.ts reads.
 *
 * Docker excludes .git (see .dockerignore), so the dates cannot be computed
 * during the platform build: they are generated here, committed, and refreshed
 * whenever page content changes.
 *
 *   npm run sitemap:lastmod && git add app/data/sitemap-lastmod.json
 *
 * A route's date is the committer date of its own page.tsx, raised to the date
 * of the shared data or template file that actually feeds it (a state page
 * changes when states.json changes, even if its page.tsx did not).
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const git = args => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

const dateOf = file => {
  try {
    return git(["log", "-1", "--format=%cI", "--", file]) || null;
  } catch {
    return null;
  }
};

const latest = (...dates) => dates.filter(Boolean).sort().at(-1) ?? null;

/** Shared files whose edits change rendered content without touching page.tsx. */
const DATA_DEPS = [
  { test: p => p.startsWith("/sales-tax"), files: ["app/data/sales-tax.json", "app/data/state-sales-tax.json", "app/data/sales-tax-editorial.json"] },
  { test: p => p.startsWith("/biweekly"), files: ["app/data/biweekly-pay-editorial.json", "app/data/biweekly-pay-state-editorial.json"] },
  { test: p => p.startsWith("/salary"), files: ["app/data/salary.json"] },
  { test: p => p.startsWith("/hourly"), files: ["app/data/hourly-rates.json"] },
  // State situation pages are rendered from two config files: CA/NY have their own,
  // the other states share stateSituations.ts. Keep the dependency split so a CA-only
  // edit does not bump Florida or Texas lastmod.
  { test: p => /^\/(california|new-york)-paycheck-calculator-with-/.test(p), files: ["app/lib/stateSituationsCaNy.ts"] },
  { test: p => /-paycheck-calculator-with-/.test(p), files: ["app/lib/stateSituations.ts"] },
  { test: p => /^\/[a-z-]+-paycheck-calculator$/.test(p) || /income-tax-calculator$/.test(p) || /-state-tax-calculator$/.test(p), files: ["app/data/states.json", "app/data/state-editorial.json"] },
  { test: p => p.startsWith("/blog"), files: ["app/lib/blogPosts.ts"] },
  { test: p => p.startsWith("/2027-"), files: ["app/lib/taxYear2027.ts"] },
  { test: p => p.startsWith("/standard-deduction") || p.startsWith("/tax-table") || p.startsWith("/capital-gains") || p.startsWith("/tax-computation"), files: ["app/data/capital-gains.json", "app/lib/taxYear2026.ts"] },
];

const dataDate = p =>
  latest(...DATA_DEPS.filter(d => d.test(p)).flatMap(d => d.files.map(dateOf)));

const files = git(["ls-files", "app"]).split("\n").filter(f => f.endsWith("/page.tsx"));
const paths = {};
const families = {};

for (const file of files) {
  const route = file.replace(/^app/, "").replace(/\/page\.tsx$/, "") || "/";
  const date = dateOf(file);
  if (!date) continue;

  if (route.includes("[")) {
    // A dynamic template: every URL it renders shares its date. Root-level
    // templates such as app/[location] predate the path, so they key as "*".
    const key = route.startsWith("/[") ? "*" : `/${route.split("/")[1]}`;
    families[key] = latest(families[key], date, dataDate(key === "*" ? "" : key));
    continue;
  }

  paths[route] = latest(date, dataDate(route));
}

const generatedAt = new Date().toISOString();
const payload = { generatedAt, paths, families };
writeFileSync(new URL("../app/data/sitemap-lastmod.json", import.meta.url), JSON.stringify(payload, null, 1) + "\n");

const count = Object.keys(paths).length;
console.log(`wrote app/data/sitemap-lastmod.json — ${count} paths, families: ${Object.keys(families).join(", ")}`);
