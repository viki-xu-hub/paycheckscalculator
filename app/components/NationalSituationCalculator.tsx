"use client";

import { useEffect, useState } from "react";
import { StateBonusCalculator, StateChildSupportCalculator, StateDependentsCalculator } from "./StateSituationCalculators";
import { NATIONAL_DEFAULT_STATE, NATIONAL_STATE_OPTIONS } from "../lib/nationalSituations";
import { SITUATION_LABEL, type SituationKind } from "../lib/stateSituations";

const CALCULATORS = {
  bonus: StateBonusCalculator,
  dependents: StateDependentsCalculator,
  "child-support": StateChildSupportCalculator,
} as const;

// The state lives in ?state=xx so a chosen state can be shared or bookmarked.
// The page itself stays one URL with one canonical.
export function NationalSituationCalculator({ kind }: { kind: SituationKind }) {
  const [value, setValue] = useState(NATIONAL_DEFAULT_STATE);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("state")?.toLowerCase();
    if (fromUrl && NATIONAL_STATE_OPTIONS.some(option => option.value === fromUrl)) setValue(fromUrl);
  }, []);

  const choose = (next: string) => {
    setValue(next);
    const url = new URL(window.location.href);
    if (next === NATIONAL_DEFAULT_STATE) url.searchParams.delete("state");
    else url.searchParams.set("state", next);
    window.history.replaceState(null, "", url);
  };

  const option = NATIONAL_STATE_OPTIONS.find(item => item.value === value) ?? NATIONAL_STATE_OPTIONS[NATIONAL_STATE_OPTIONS.length - 1];
  const statePath = option.statePath(kind);
  const Calculator = CALCULATORS[kind];

  const stateField = (
    <label className="field">
      <span>Your state</span>
      <select value={option.value} onChange={event => choose(event.target.value)}>
        {NATIONAL_STATE_OPTIONS.map(item => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <small style={{ display: "block", marginTop: 6, fontSize: 12, color: "#667a8a", lineHeight: 1.5 }}>
        {statePath ? (
          <>
            Uses {option.label} rules. Full guide:{" "}
            <a className="text-link" href={statePath}>
              {option.label} paycheck calculator {SITUATION_LABEL[kind].toLowerCase()}
            </a>
          </>
        ) : (
          <>
            Federal withholding and FICA only. Find your state on the{" "}
            <a className="text-link" href="/state-paycheck-calculators">state paycheck calculators</a> page.
          </>
        )}
      </small>
    </label>
  );

  return <Calculator config={option.config} federalOnly={option.federalOnly} stateField={stateField} />;
}
