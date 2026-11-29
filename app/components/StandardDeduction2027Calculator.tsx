"use client";

import { withEmbed } from "./EmbedFrame";
import { useId, useMemo, useState } from "react";
import { money, type FilingStatusKey } from "../lib/qualifiedDividends";
import {
  SENIOR_DEDUCTION_2027,
  STATUS_LABEL_2027,
  ordinaryTax2027,
  standardDeduction2027,
} from "../lib/taxYear2027";

const ORDER: FilingStatusKey[] = ["single", "married", "separate", "head"];

function StandardDeduction2027Calculator() {
  const [statusKey, setStatusKey] = useState<FilingStatusKey>("single");
  const [you65, setYou65] = useState(false);
  const [youBlind, setYouBlind] = useState(false);
  const [spouse65, setSpouse65] = useState(false);
  const [spouseBlind, setSpouseBlind] = useState(false);
  const [dependent, setDependent] = useState(false);
  const [earned, setEarned] = useState(5000);
  const [itemized, setItemized] = useState(0);
  const [agi, setAgi] = useState(70000);
  const statusId = useId();

  const joint = statusKey === "married";

  const r = useMemo(() => {
    const boxes = [you65, youBlind, joint && spouse65, joint && spouseBlind].filter(Boolean).length;
    const sd = standardDeduction2027({ key: statusKey, boxes, dependent, earnedIncome: earned });
    const seniors = [you65, joint && spouse65].filter(Boolean).length;
    const taxable = Math.max(0, agi - sd.total);
    return {
      ...sd,
      boxes,
      seniors,
      taxable,
      tax: ordinaryTax2027(taxable, statusKey),
      itemizeWins: itemized > sd.total,
    };
  }, [statusKey, you65, youBlind, spouse65, spouseBlind, joint, dependent, earned, itemized, agi]);

  return (
    <div className="calculator national-calculator" id="calculator">
      <section className="inputs">
        <div className="section-heading">
          <span className="step">1</span>
          <div>
            <p className="panel-title">Your situation on Dec 31, 2027</p>
            <p>Results update instantly.</p>
          </div>
        </div>

        <label className="field" htmlFor={statusId}>
          <span>Filing status</span>
          <select id={statusId} value={statusKey} onChange={e => setStatusKey(e.target.value as FilingStatusKey)}>
            {ORDER.map(key => (
              <option key={key} value={key}>{STATUS_LABEL_2027[key]}</option>
            ))}
          </select>
          <small>Married filing jointly also covers a qualifying surviving spouse.</small>
        </label>

        <Check label="I am 65 or older" checked={you65} onChange={setYou65} />
        <Check label="I am blind" checked={youBlind} onChange={setYouBlind} />
        {joint && (
          <>
            <Check label="My spouse is 65 or older" checked={spouse65} onChange={setSpouse65} />
            <Check label="My spouse is blind" checked={spouseBlind} onChange={setSpouseBlind} />
          </>
        )}
        <Check label="Someone can claim me as a dependent" checked={dependent} onChange={setDependent} />
        {dependent && <NumberField label="Your earned income (wages, tips)" value={earned} setValue={setEarned} />}
        <NumberField label="Itemized deductions, if you know them (optional)" value={itemized} setValue={setItemized} />
        <NumberField label="Your adjusted gross income (optional)" value={agi} setValue={setAgi} />
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading light">
          <span className="step">2</span>
          <div>
            <p className="panel-title">Your 2027 standard deduction</p>
            <p>{STATUS_LABEL_2027[statusKey]}</p>
          </div>
        </div>

        <div className="net-amount">
          <span>STANDARD DEDUCTION</span>
          <strong>{money(r.total)}</strong>
          <small>
            {itemized > 0
              ? r.itemizeWins
                ? `Itemizing deducts ${money(itemized - r.total)} more — itemize instead`
                : `${money(r.total - itemized)} more than your itemized deductions`
              : "Subtracted from AGI to get taxable income"}
          </small>
        </div>

        <div className="breakdown">
          <div><span>{dependent ? "Dependent standard deduction" : "Basic standard deduction"}</span><b>{money(r.base)}</b></div>
          <div><span>Additional for age or blindness ({r.boxes} × {money(r.perBox)})</span><b>{money(r.additional)}</b></div>
          <div><span>Total standard deduction</span><b>{money(r.total)}</b></div>
          <div><span>Adjusted gross income</span><b>{money(agi)}</b></div>
          <div><span>Taxable income (AGI − deduction)</span><b>{money(r.taxable)}</b></div>
          <div><span>Estimated 2027 federal income tax</span><b>{money(r.tax)}</b></div>
        </div>

        <div className="result-note">
          <span>ⓘ</span>
          <p>
            The tax line uses the 2027 rate schedule on {money(r.taxable)} of taxable income and ignores credits and
            other adjustments. See the <a className="text-link" href="/2027-tax-brackets">2027 tax brackets</a> for the
            full rate table.
          </p>
        </div>

        {r.seniors > 0 && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>
              You may also claim the separate senior deduction of {money(SENIOR_DEDUCTION_2027.amount)} per person 65 or
              older ({money(SENIOR_DEDUCTION_2027.amount * r.seniors)} here), whether or not you itemize. It phases out
              above modified AGI of {money(SENIOR_DEDUCTION_2027.phaseOutSingle)} (
              {money(SENIOR_DEDUCTION_2027.phaseOutJoint)} joint) and is not included above.
              {statusKey === "separate" && " Married couples must file jointly to claim it."}
            </p>
          </div>
        )}

        {statusKey === "separate" && (
          <div className="result-note">
            <span>ⓘ</span>
            <p>If your spouse itemizes on a separate return, you must itemize too; your standard deduction is $0.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="field checkbox-field">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
    </label>
  );
}

function NumberField({ label, value, setValue }: { label: string; value: number; setValue: (v: number) => void }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="money-input">
        <span>$</span>
        <input id={id} type="number" min="0" step="100" value={value} onChange={e => setValue(Number(e.target.value))} />
      </div>
    </label>
  );
}

export default withEmbed(StandardDeduction2027Calculator);
