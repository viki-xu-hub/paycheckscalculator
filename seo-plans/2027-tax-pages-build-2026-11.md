# 2027 tax-year pages — build log

**Built:** 2026-11-29. **Status:** pages ① and ② live in code, not deployed.

## Shipped

| Page | Module map | Internal links added |
| --- | --- | --- |
| `/2027-standard-deduction` | Four amount cards, 2027-vs-2026 table by status, 65+/blind examples, $6,000 senior deduction block, dependent rule, standard-vs-itemized rule, AGI → taxable → tax example, calculator with AGI input | Site nav, `/standard-deduction-2026` hero note, `/tax-table-2026`, homepage 2027 section |
| `/2027-tax-brackets` | Four-status rate table (all seven brackets), MFJ anchor block `#married-filing-jointly`, worked examples at $50k/$75k/$100k/$150k, 2027-vs-2026 threshold table, "when will the 2027 brackets be released" H2, bracket calculator with per-bracket breakdown | Site nav, `/standard-deduction-2026`, `/tax-table-2026`, homepage 2027 section |

Shared: `app/lib/taxYear2027.ts` (bracket schedules with per-bracket base tax, standard deduction, age/blind, dependent rule, 2027 retirement limits), `app/components/StandardDeduction2027Calculator.tsx`, `app/components/TaxBrackets2027Calculator.tsx`, `.amount-cards` in `globals.css`.

## Numbers and sources

- 2027 standard deduction: $16,600 single / $33,200 joint / $24,925 head of household / $16,600 separate. Age 65+ or blind: $1,700 married, $2,100 unmarried. Dependent: greater of $1,400 or earned income + $500.
- 2027 brackets (single lower bounds): 0 / 12,800 / 52,025 / 109,125 / 208,325 / 264,550 / 661,375. Joint thresholds double the single ones through the 35% bracket; the 37% joint threshold is $793,650, less than double. MFS uses exactly half of each joint threshold.
- Sources: Rev. Proc. 2026-35 (§3.01 rates, §3.15 standard deduction, age/blind, dependents); IR-2026-133 (Nov. 5, 2026); IR-2026-136 and Notice 2026-66 (retirement limits, Nov. 12, 2026).

## Verified

- `npx tsc --noEmit` clean; eslint clean on the new files.
- `npm run build:vinext` succeeds; both pages render 200 from the standalone server.
- Every internal link on both pages resolves (120 per page); `sitemap.xml` lists both URLs.
- Computed examples cross-checked by hand: single $100k → $12,890 tax; MFJ $150k → $14,779; single 65+ total offset $24,700; couple both 65+ $48,600.

## URL convention note

Plan named `/2027-standard-deduction` and `/2027-tax-brackets` (year-first). Existing siblings are year-last (`/standard-deduction-2026`, `/tax-table-2026`, `/capital-gains-tax-rate-2026`). Built as specified; renaming to year-last is a two-line change plus redirects if preferred.

## Next

- ④ `/2027-401k-limits` (by 12/14): 402(g) $25,500, catch-up 50+ $8,500, 60–63 $11,750, 415(c) $75,000, comp limit $375,000, HCE $170,000, IRA $7,500 / +$1,100. 2026 comparators already in `RETIREMENT_2026`.
- ⑤ paycheck calculator tax-year toggle (2026/2027) by end of December.
- ③ MFJ: watch GSC ranking for "2027 tax brackets married filing jointly" for three weeks before splitting `#married-filing-jointly` into its own page.
- Off-page, per plan: `/2027-tax-brackets` needs 45–100 referring domains to compete; internal links alone will not get it past the current DR 19.
