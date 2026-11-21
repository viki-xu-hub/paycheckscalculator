import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { NationalSituationCalculator } from "./NationalSituationCalculator";
import { EXAMPLE_SALARY, EXAMPLE_SUPPORT_MONTHLY, bonusExample, dependentsExamples, supportExamples } from "../lib/situationCharts";
import { NATIONAL_SITUATION_KINDS, NATIONAL_STATE_OPTIONS, nationalSituationPath } from "../lib/nationalSituations";
import { OTHER_DEPENDENT_CREDIT, QUALIFYING_CHILD_CREDIT } from "../lib/paycheckExtras";
import { SITUATION_LABEL, type SituationKind } from "../lib/stateSituations";

const SITE = "https://www.paycheckscalculator.org";
const LAST_MODIFIED = "2026-11-21";
const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

type Faq = { q: string; a: string };

const STATES = NATIONAL_STATE_OPTIONS.filter(option => !option.federalOnly);
const FEDERAL = NATIONAL_STATE_OPTIONS.find(option => option.federalOnly)!;

/* ------------------------------------------------------------------- Copy */

const COPY: Record<SituationKind, { title: string; description: string; h1: string; eyebrow: string; keyword: string; about: string }> = {
  dependents: {
    title: "Paycheck Calculator With Dependents (2026) — Take-Home Pay by State",
    description:
      "Free paycheck calculator with dependents: see how 2026 W-4 Step 3 credits ($2,200 per child, $500 per other dependent) and state allowances change your take-home pay.",
    h1: "Paycheck Calculator With Dependents",
    eyebrow: "2026 · FORM W-4 STEP 3",
    keyword: "paycheck calculator with dependents",
    about: "Federal W-4 Step 3 dependent credits and state withholding allowances",
  },
  "child-support": {
    title: "Paycheck Calculator With Child Support — 2026 Take-Home Pay",
    description:
      "Paycheck calculator with child support: estimate 2026 take-home pay after support withholding, the federal 50–65% disposable-earnings limit and state payor fees.",
    h1: "Paycheck Calculator With Child Support",
    eyebrow: "2026 · CHILD SUPPORT WITHHOLDING",
    keyword: "paycheck calculator with child support",
    about: "Child support income withholding and federal CCPA limits",
  },
  bonus: {
    title: "Paycheck Calculator With Bonus — 2026 Bonus Take-Home by State",
    description:
      "Paycheck calculator with bonus: see 2026 bonus take-home pay after the 22% federal flat rate or the aggregate method, FICA and state supplemental tax.",
    h1: "Paycheck Calculator With Bonus",
    eyebrow: "2026 · SUPPLEMENTAL WAGE WITHHOLDING",
    keyword: "paycheck calculator with bonus",
    about: "Federal and state supplemental wage withholding on bonuses",
  },
};

export function nationalSituationMetadata(kind: SituationKind): Metadata {
  const copy = COPY[kind];
  const canonical = `${SITE}${nationalSituationPath(kind)}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: canonical,
      type: "website",
      siteName: "Paycheck Calculator",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: copy.title }],
    },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
  };
}

/* ------------------------------------------------------------ Page pieces */

const cell = { padding: "8px 10px" } as const;
const listStyle = { color: "#667a8a", lineHeight: 1.9, fontSize: 14, paddingLeft: 20, marginTop: 14 } as const;

function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginTop: 20 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <caption style={{ captionSide: "bottom", paddingTop: 10, fontSize: 12, color: "#7b8b98", textAlign: "left" }}>{caption}</caption>
        <thead>
          <tr style={{ borderBottom: "2px solid #e0e7ef" }}>
            {head.map((label, index) => (
              <th key={label} scope="col" style={{ ...cell, textAlign: index === 0 ? "left" : "right", fontWeight: 600 }}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} style={{ borderBottom: "1px solid #e0e7ef", background: rowIndex % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)" }}>
              {row.map((value, index) =>
                index === 0 ? (
                  <th key={index} scope="row" style={{ ...cell, textAlign: "left", fontWeight: 600 }}>{value}</th>
                ) : (
                  <td key={index} style={{ ...cell, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{value}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Prose({ kicker, heading, intro, children }: { kicker: string; heading: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="seo-section text-left">
      <p className="kicker">{kicker}</p>
      <h2>{heading}</h2>
      {intro && <p className="seo-section-intro">{intro}</p>}
      {children}
    </section>
  );
}

function stateLink(option: (typeof STATES)[number], kind: SituationKind) {
  return (
    <a className="text-link" href={option.statePath(kind) ?? "#"}>
      {option.label}
    </a>
  );
}

/* ------------------------------------------------- Kind-specific sections */

function DependentsBody() {
  const rows = STATES.map(option => {
    const examples = dependentsExamples(option.config);
    return { option, none: examples[0], two: examples[2] };
  });
  const perCheck = (annual: number, periods: number) => fmt2.format(annual / periods);
  return (
    <>
      <Prose
        kicker="HOW IT WORKS"
        heading="How Dependents Change Your Paycheck"
        intro="Dependents do not change your gross pay. They lower the federal income tax withheld, and in some states they lower state withholding too."
      >
        <p style={{ marginTop: 14 }}>
          On the 2026 Form W-4, Step 3 counts {fmt.format(QUALIFYING_CHILD_CREDIT)} for each qualifying child under 17
          and {fmt.format(OTHER_DEPENDENT_CREDIT)} for each other dependent, such as a child 17 or older or a relative you
          support. Payroll divides that total by your pay periods and subtracts it from the federal tax on each check,
          as long as your total income is under $200,000 ($400,000 married filing jointly).
        </p>
        <p style={{ marginTop: 14 }}>
          State withholding works differently. Some states count dependents as allowances or exemptions on their own
          form, which removes a fixed amount of wages from state tax. States with no wage income tax have nothing to
          adjust. Social Security and Medicare never change with dependents.
        </p>
        <DataTable
          caption="Each child under 17 is worth $2,200 a year on Step 3, assuming federal withholding is large enough to absorb it."
          head={["Pay schedule", "Paychecks / year", "Added per check, 1 child", "Added per check, 2 children"]}
          rows={[
            ["Weekly", "52", perCheck(QUALIFYING_CHILD_CREDIT, 52), perCheck(QUALIFYING_CHILD_CREDIT * 2, 52)],
            ["Bi-weekly", "26", perCheck(QUALIFYING_CHILD_CREDIT, 26), perCheck(QUALIFYING_CHILD_CREDIT * 2, 26)],
            ["Semi-monthly", "24", perCheck(QUALIFYING_CHILD_CREDIT, 24), perCheck(QUALIFYING_CHILD_CREDIT * 2, 24)],
            ["Monthly", "12", perCheck(QUALIFYING_CHILD_CREDIT, 12), perCheck(QUALIFYING_CHILD_CREDIT * 2, 12)],
          ]}
        />
      </Prose>

      <Prose
        kicker="BY STATE"
        heading="Take-Home Pay With Two Children, State by State"
        intro={`${fmt.format(EXAMPLE_SALARY)} salary, married filing jointly, bi-weekly pay, no pre-tax deductions. The state column shows what state allowances add on top of the federal credit.`}
      >
        <DataTable
          caption="Estimates use 2026 federal and state withholding formulas. New York excludes New York City tax."
          head={["State", "Take-home, no dependents", "Take-home, 2 children", "Federal gain / check", "State gain / check"]}
          rows={rows.map(({ option, none, two }) => [
            stateLink(option, "dependents"),
            fmt2.format(none.netPerCheck),
            fmt2.format(two.netPerCheck),
            fmt2.format(two.federalSaved / 26),
            option.config.dependents.formName ? fmt2.format(two.stateSaved / 26) : "No state tax",
          ])}
        />
        <ul style={listStyle}>
          {STATES.filter(option => option.config.dependents.formName).map(option => (
            <li key={option.value}>
              {option.label}: dependents go on Form {option.config.dependents.formName} as {option.config.dependents.unit}.
            </li>
          ))}
          {STATES.filter(option => !option.config.dependents.formName).map(option => (
            <li key={option.value}>{option.label}: no wage income tax, so only federal withholding changes.</li>
          ))}
        </ul>
      </Prose>
    </>
  );
}

function ChildSupportBody() {
  const rows = STATES.map(option => ({ option, example: supportExamples(option.config)[2] }));
  const federal = supportExamples(FEDERAL.config)[2];
  return (
    <>
      <Prose
        kicker="HOW IT WORKS"
        heading="How Child Support Comes Out of Your Paycheck"
        intro="Support is withheld after taxes. Your employer figures federal, state and FICA taxes on your full gross pay, then takes the support deduction from what is left."
      >
        <ol style={listStyle}>
          <li>Start with gross pay for the period.</li>
          <li>Subtract the deductions required by law — federal income tax, Social Security, Medicare and state or local income tax — to get disposable earnings.</li>
          <li>Apply the withholding limit: under the federal Consumer Credit Protection Act, 50% of disposable earnings if you support another spouse or child, 60% if you do not, plus 5 points when support is more than 12 weeks behind.</li>
          <li>Convert the monthly order to your pay schedule (monthly amount × 12 ÷ paychecks per year).</li>
          <li>Withhold the lower of the order and the limit, plus any fee your state allows.</li>
        </ol>
        <p style={{ marginTop: 14 }}>
          Voluntary deductions such as 401(k) contributions stay in disposable earnings, so they do not lower the limit.
          Some states set a tighter cap than the federal one; California and Texas both stop at 50%.
        </p>
      </Prose>

      <Prose
        kicker="BY STATE"
        heading={`An ${fmt.format(EXAMPLE_SUPPORT_MONTHLY)} Monthly Order on a ${fmt.format(EXAMPLE_SALARY)} Salary`}
        intro="Single filer, bi-weekly pay, no other family supported, support current. Withheld amounts include any state payor fee."
      >
        <DataTable
          caption="Disposable earnings are pay after federal and state income tax, Social Security and Medicare (and state payroll premiums where they apply)."
          head={["State", "Disposable / check", "Limit / check", "Withheld / check", "Take-home / check"]}
          rows={[
            ...rows.map(({ option, example }) => [
              stateLink(option, "child-support"),
              fmt2.format(example.disposable),
              fmt2.format(example.limit),
              fmt2.format(example.withheld),
              fmt2.format(example.takeHome),
            ]),
            ["Federal only (no state tax)", fmt2.format(federal.disposable), fmt2.format(federal.limit), fmt2.format(federal.withheld), fmt2.format(federal.takeHome)],
          ]}
        />
        <ul style={listStyle}>
          {STATES.map(option => (
            <li key={option.value}>
              {option.label}: {option.config.childSupport.fee ? option.config.childSupport.fee.label : "no payor fee modeled"}
              {option.config.childSupport.flatShare ? `; withholding capped at ${option.config.childSupport.flatShare * 100}% of disposable earnings` : "; federal 50–65% limits"}.
            </li>
          ))}
        </ul>
        <p className="calc-note" style={{ marginTop: 16 }}>
          This calculator shows how an existing order affects your paycheck. It does not set a guideline support
          amount; only a court or your state child support agency can set or change an order.
        </p>
      </Prose>
    </>
  );
}

function BonusBody() {
  const rows = STATES.map(option => ({ option, example: bonusExample(option.config, 5000) }));
  return (
    <>
      <Prose
        kicker="HOW IT WORKS"
        heading="How a Bonus Is Taxed on Your Paycheck"
        intro="A bonus is a supplemental wage. It is taxed as ordinary income when you file, but payroll withholds on it under special rules."
      >
        <p style={{ marginTop: 14 }}>
          Employers can withhold a flat 22% federal rate on a bonus paid separately from regular wages (37% on
          supplemental wages above $1 million in a year). Or they can add the bonus to a regular paycheck and withhold
          on the combined amount as if you earned it every period — the aggregate method, which usually withholds more
          up front. Social Security (6.2% up to the $184,500 wage base) and Medicare (1.45%) apply either way.
        </p>
        <p style={{ marginTop: 14 }}>
          States add their own layer. Some have a flat supplemental rate, some run the bonus through regular
          withholding tables, and states with no wage income tax take nothing. Over-withholding is not extra tax: it
          comes back when you file.
        </p>
      </Prose>

      <Prose
        kicker="BY STATE"
        heading="Take-Home From a $5,000 Bonus, State by State"
        intro={`${fmt.format(EXAMPLE_SALARY)} salary, single filer, bi-weekly pay, no 401(k) deferral on the bonus.`}
      >
        <DataTable
          caption="Separate check uses the 22% federal flat rate and the state's supplemental rate; aggregate annualizes the combined paycheck."
          head={["State", "State rate (separate check)", "Take-home, separate check", "Take-home, aggregate"]}
          rows={rows.map(({ option, example }) => [
            stateLink(option, "bonus"),
            option.config.bonus.supplementalRate ? `${(option.config.bonus.supplementalRate * 100).toFixed(2)}%` : "0%",
            fmt.format(example.flat.net),
            fmt.format(example.aggregate.net),
          ])}
        />
        <p className="calc-note" style={{ marginTop: 16 }}>
          To check which method your employer used, divide the federal tax on the bonus line of your pay stub by the
          gross bonus. Close to 22% means the flat method; noticeably higher means the aggregate method.
        </p>
      </Prose>
    </>
  );
}

/* --------------------------------------------------------------- FAQs */

const FAQS: Record<SituationKind, Faq[]> = {
  dependents: [
    {
      q: "How much does a dependent add to my paycheck?",
      a: "A qualifying child under 17 is worth $2,200 a year on Step 3 of the 2026 W-4. On a bi-weekly schedule that adds about $84.62 to each check; weekly, about $42.31. An other dependent is worth $500 a year, about $19.23 per bi-weekly check.",
    },
    {
      q: "Do dependents lower Social Security and Medicare?",
      a: "No. Social Security and Medicare are flat percentages of wages and ignore dependents. Only federal income tax withholding, and state withholding in states that use dependent allowances, change.",
    },
    {
      q: "Do dependents change my state tax withholding?",
      a: "It depends on the state. Illinois, Ohio, California and New York let you count dependents on their state withholding forms, which lowers state tax. Texas and Florida have no wage income tax, so only federal withholding changes.",
    },
    {
      q: "Is there an income limit for claiming dependents on the W-4?",
      a: "Step 3 asks you to claim dependents only if your total income will be $200,000 or less, or $400,000 or less if married filing jointly. Above those amounts this calculator does not apply the credit.",
    },
    {
      q: "What if the dependent credit is larger than my federal withholding?",
      a: "Withholding cannot go below zero. If the credit exceeds the federal tax that would otherwise be withheld, the federal line drops to zero and the rest of the credit is claimed on your tax return.",
    },
    {
      q: "Should both spouses claim the children on their W-4s?",
      a: "No. Claim the dependents on one job only, usually the higher-paying one, or split the Step 3 amount between the two W-4s. Claiming them twice leaves your household under-withheld.",
    },
  ],
  "child-support": [
    {
      q: "Is child support taken out before or after taxes?",
      a: "After. Federal, state and FICA taxes are calculated on your full gross pay, and the support deduction comes out of what is left. Child support is not deductible for the payer.",
    },
    {
      q: "What is the most that can be withheld for child support?",
      a: "Under the federal Consumer Credit Protection Act, up to 50% of disposable earnings if you support another spouse or child, or 60% if you do not, plus 5 percentage points when support is more than 12 weeks in arrears. Some states set a lower cap, such as 50% in California and Texas.",
    },
    {
      q: "What are disposable earnings?",
      a: "Gross pay minus deductions required by law: federal, state and local income tax, Social Security and Medicare. Voluntary deductions like 401(k) contributions and most insurance premiums stay in, so they do not reduce the limit.",
    },
    {
      q: "Can my employer charge a fee for child support withholding?",
      a: "Many states let employers keep a small fee. Illinois allows up to $5 a month, Florida $5 for the first deduction and $2 after, Ohio adds a 2% processing charge, and California allows $1.50 per payment. Pick your state in the calculator to include its fee.",
    },
    {
      q: "Does this calculator tell me how much child support I will owe?",
      a: "No. It shows what an existing order does to your paycheck. Guideline support amounts are set by a court or your state child support agency under state formulas.",
    },
    {
      q: "What happens if my order is more than the withholding limit?",
      a: "Your employer withholds only up to the limit. The unpaid difference is still owed and accrues as past-due support.",
    },
  ],
  bonus: [
    {
      q: "How much tax is taken out of a bonus?",
      a: "If the bonus is paid separately, federal withholding is usually a flat 22%, plus 7.65% for Social Security and Medicare and any state supplemental tax. If the bonus is added to a regular paycheck, payroll uses the aggregate method, which often withholds more.",
    },
    {
      q: "Are bonuses taxed more than regular pay?",
      a: "No. A bonus is ordinary income taxed at your normal rates on your return. Withholding can be higher on the bonus check, but any excess comes back as a refund when you file.",
    },
    {
      q: "What is the aggregate method?",
      a: "Payroll adds the bonus to your regular wages for the period, figures withholding on the total as if you earned it every period, and subtracts what it would have withheld on regular pay alone. Because the combined check looks like a higher annual salary, more is usually withheld.",
    },
    {
      q: "Do states tax bonuses differently?",
      a: "Yes. California withholds 10.23% on bonuses, New York 11.70%, Illinois its 4.95% flat rate and Ohio 2.75%; Texas and Florida have no wage income tax. Pick your state in the calculator to apply its rule.",
    },
    {
      q: "Can I lower the tax on my bonus?",
      a: "Contributing part of the bonus to a 401(k), if your plan allows it, lowers federal and most state income tax withholding. Social Security and Medicare still apply to the deferred amount.",
    },
    {
      q: "What changes above $1 million in bonuses?",
      a: "Supplemental wages above $1 million in a calendar year must be withheld at 37% federal, the top income tax rate, regardless of the W-4.",
    },
  ],
};

const SOURCES: Record<SituationKind, { label: string; url: string }[]> = {
  dependents: [
    { label: "2026 IRS Form W-4, Step 3", url: "https://www.irs.gov/forms-pubs/about-form-w-4" },
    { label: "IRS Publication 15-T (percentage method)", url: "https://www.irs.gov/publications/p15t" },
  ],
  "child-support": [
    { label: "U.S. Department of Labor Fact Sheet 30 (CCPA garnishment limits)", url: "https://www.dol.gov/agencies/whd/fact-sheets/30-cppa" },
    { label: "IRS Publication 15-T (percentage method)", url: "https://www.irs.gov/publications/p15t" },
  ],
  bonus: [
    { label: "IRS Publication 15, section 7 (supplemental wages)", url: "https://www.irs.gov/publications/p15" },
    { label: "IRS Publication 15-T (percentage method)", url: "https://www.irs.gov/publications/p15t" },
    { label: "Social Security Administration 2026 wage base", url: "https://www.ssa.gov/oact/cola/cbb.html" },
  ],
};

const INTRO: Record<SituationKind, string> = {
  dependents:
    "Enter your salary and the children and other dependents you claim to see how much each one adds to your take-home pay. Pick your state to include its withholding allowances.",
  "child-support":
    "Enter your pay and the monthly amounts in your support order to see what is withheld each paycheck, whether the withholding limit caps it, and what you take home.",
  bonus:
    "Enter your salary and bonus, then compare a separate bonus check with a bonus added to a regular paycheck. Pick your state to include its supplemental tax.",
};

const TRUST: Record<SituationKind, string[]> = {
  dependents: ["2026 W-4 Step 3 credits", "State allowances included", "No sign-up required"],
  "child-support": ["Federal 50–65% limits", "State fees and caps", "No sign-up required"],
  bonus: ["22% flat and aggregate methods", "State supplemental rates", "No sign-up required"],
};

const BLURB: Record<SituationKind, string> = {
  dependents: "W-4 credits on each paycheck →",
  "child-support": "Take-home after support withholding →",
  bonus: "Bonus take-home after withholding →",
};

/* ------------------------------------------------------------------ Page */

export function NationalSituationPage({ kind }: { kind: SituationKind }) {
  const copy = COPY[kind];
  const faqs = FAQS[kind];
  const canonical = `${SITE}${nationalSituationPath(kind)}`;
  const otherKinds = NATIONAL_SITUATION_KINDS.filter(item => item !== kind);
  const label = SITUATION_LABEL[kind];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `Paycheck Calculator ${label}`,
      url: canonical,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: copy.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `Paycheck Calculator ${label}`,
      url: canonical,
      dateModified: LAST_MODIFIED,
      about: copy.about,
      description: copy.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: `Paycheck Calculator ${label}`, item: canonical },
      ],
    },
  ];

  return (
    <main>
      {schemas.map(schema => (
        <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <SiteHeader />

      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span>Paycheck Calculator {label}</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">{copy.eyebrow}</div>
        <h1>{copy.h1}</h1>
        <div className="hero-intro">
          <p>{INTRO[kind]}</p>
        </div>
        <NationalSituationCalculator kind={kind} />
        <div className="trust-row">
          {TRUST[kind].map(item => (
            <span key={item}>✓ {item}</span>
          ))}
        </div>
      </section>

      {kind === "dependents" && <DependentsBody />}
      {kind === "child-support" && <ChildSupportBody />}
      {kind === "bonus" && <BonusBody />}

      <section className="seo-section">
        <p className="kicker">BY STATE</p>
        <h2>State Paycheck Calculators {label}</h2>
        <p>Each state page covers that state&apos;s own forms, rates and rules in detail, with worked examples.</p>
        <div className="tool-links">
          {STATES.map(option => (
            <a key={option.value} href={option.statePath(kind) ?? "#"}>
              <b>{option.label} Paycheck Calculator {label}</b>
              <span>{BLURB[kind]}</span>
            </a>
          ))}
          {otherKinds.map(item => (
            <a key={item} href={nationalSituationPath(item)}>
              <b>Paycheck Calculator {SITUATION_LABEL[item]}</b>
              <span>{BLURB[item]}</span>
            </a>
          ))}
          <a href="/">
            <b>Paycheck Calculator</b>
            <span>Regular take-home pay in any state →</span>
          </a>
        </div>
      </section>

      <section className="faq">
        <p className="kicker">COMMON QUESTIONS</p>
        <h2>Paycheck Calculator {label}: Questions</h2>
        {faqs.map(item => (
          <details key={item.q}>
            <summary>
              {item.q}
              <span>+</span>
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <section className="seo-section text-left">
        <p className="kicker">CALCULATION SOURCES</p>
        <h2>Sources Behind This Calculator</h2>
        <p>
          This {copy.keyword} uses the IRS percentage method from Publication 15-T for regular federal withholding,
          2026 Social Security and Medicare rates, and each listed state&apos;s own withholding rules. With &ldquo;another
          state&rdquo; selected, it shows federal withholding and FICA only.
        </p>
        <ul className="checklist">
          {SOURCES[kind].map(item => (
            <li key={item.label}>
              <a className="text-link" href={item.url} target="_blank" rel="noopener noreferrer">{item.label}</a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 16 }}>
          Full assumptions are documented on our <a className="text-link" href="/methodology">methodology page</a>.
        </p>
        <div className="reviewer">
          <p><small>Reviewed by: Paycheck Calculator Editorial Team</small></p>
          <p><small>Last Updated: November 2026</small></p>
        </div>
        <p style={{ marginTop: 16, fontSize: 13, color: "#7b8b98", lineHeight: 1.7 }}>
          <strong>Disclaimer:</strong> the {copy.keyword} produces estimates for informational purposes only. Your
          employer&apos;s payroll system, your W-4 and state withholding forms, local taxes and year-to-date wages all
          affect the actual amounts withheld.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
