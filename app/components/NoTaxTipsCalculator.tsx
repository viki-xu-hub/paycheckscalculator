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
import { estimateTips } from "../lib/tipsDeduction";
import type { TipsStatus } from "../lib/tipsDeduction";

type StateOption = { value: string; label: string; noTax: boolean };

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/**
 * Full-year "no tax on tips" estimate. The input is qualified tips only — the
 * portion that is on the IRS occupation list and reported on a W-2, 1099 or
 * Form 4137. Base pay, service charges and promotions are not tips.
 */
function NoTaxTipsCalculator({ states }: { states: StateOption[] }) {
  const [tips, setTips] = useState(8000);
  const [otherIncome, setOtherIncome] = useState(30000);
  const [status, setStatus] = useState<TipsStatus>("single");
  const [stateCode, setStateCode] = useState("CA");

  const r = useMemo(
    () => estimateTips({ tips, otherIncome, status }),
    [tips, otherIncome, status],
  );

  const state = states.find((s) => s.value === stateCode);

  return (
    <CalcShell
      eyebrow="No Tax on Tips · tax years 2025–2028"
      title="How much of your tip income escapes federal income tax?"
    >
      <Grid>
        <NumField
          label="Qualified tips for the year"
          value={tips}
          onChange={setTips}
          step={500}
          suffix="/yr"
        />
        <NumField
          label="Other income (wages, salary)"
          value={otherIncome}
          onChange={setOtherIncome}
          step={1000}
          suffix="/yr"
        />
        <SelectField<TipsStatus>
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
      </Grid>

      <Headline
        label="Federal income tax saved for the year"
        value={fmt2(r.saved)}
        note={
          r.deduction > 0
            ? `From a ${fmt0(r.deduction)} deduction — ${pct(r.savedShareOfTips)} of the tips you entered`
            : "No deduction available at this income"
        }
      />

      <Rows>
        <Row label="Qualified tips entered" value={fmt0(tips)} />
        <Row label="Estimated modified AGI" value={fmt0(r.magi)} />
        <Row label="Statutory cap" value={fmt0(r.cap)} />
        {r.phaseout > 0 && (
          <Row label="Phase-out — $100 per $1,000 over the income limit" value={`− ${fmt0(r.phaseout)}`} />
        )}
        <Row label="Deduction you can claim" value={fmt0(r.deduction)} strong />
        <Row label="Federal income tax without the deduction" value={fmt2(r.taxBefore)} />
        <Row label="Federal income tax with the deduction" value={fmt2(r.taxAfter)} />
        <Row label="Social Security + Medicare still withheld on tips (7.65%)" value={`− ${fmt0(r.ficaOnTips)}`} />
      </Rows>

      <Note>
        {state?.noTax
          ? `${state.label} has no state income tax on wages, so the federal figure above is the whole benefit. `
          : `${state?.label ?? "Your state"} income tax is not included. Most states tax tips as ordinary wages, and whether a state follows the federal deduction varies — check your state's guidance. `}
        This is a federal income tax deduction claimed on your return, not an exemption: payroll tax or
        self-employment tax still applies, and it only covers tips in an occupation on the IRS list. If you
        are self-employed, your deduction is also limited to your net business income. This is a planning
        estimate, not tax advice.
      </Note>
    </CalcShell>
  );
}

export default withEmbed(NoTaxTipsCalculator);
