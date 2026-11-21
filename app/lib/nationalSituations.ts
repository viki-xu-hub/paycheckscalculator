// National "paycheck calculator with bonus / dependents / child support" pages.
// One page per situation; the state is a dropdown inside the calculator, and the
// page links down to every state situation page.

import { SITUATION_HUB_STATES, situationPath, situationStateByCode, type SituationKind, type SituationState } from "./stateSituations";

export const NATIONAL_SITUATION_KINDS: SituationKind[] = ["dependents", "child-support", "bonus"];

export function nationalSituationPath(kind: SituationKind) {
  return `/paycheck-calculator-with-${kind}`;
}

export const NATIONAL_SITUATION_PATHS = NATIONAL_SITUATION_KINDS.map(nationalSituationPath);

// Texas pages are hand-built, so the calculators get a config built from the
// Florida one (both have no wage income tax). Texas Family Code 158.009 caps
// income withholding at 50% of disposable earnings.
const florida = situationStateByCode.FL;

const texas: SituationState = {
  ...florida,
  code: "TX",
  name: "Texas",
  slug: "texas",
  pillarPath: "/texas-paycheck-calculator",
  bonus: { ...florida.bonus, rateLabel: "No Texas income tax" },
  childSupport: { ...florida.childSupport, fee: null, flatShare: 0.5, limitName: "Texas", agency: "Texas Office of the Attorney General" },
};

// Federal withholding and FICA only, for anyone outside the states we model.
// The engine runs as a no-income-tax state; `federalOnly` switches the labels.
const federalOnly: SituationState = {
  ...texas,
  name: "Other state",
  slug: "",
  pillarPath: "/state-paycheck-calculators",
  bonus: { ...florida.bonus, rateLabel: "state tax not included" },
  childSupport: { ...florida.childSupport, fee: null, flatShare: undefined, limitName: undefined },
};

export type NationalStateOption = {
  value: string; // dropdown and ?state= value
  label: string;
  config: SituationState;
  federalOnly: boolean;
  statePath: (kind: SituationKind) => string | null;
};

export const NATIONAL_STATE_OPTIONS: NationalStateOption[] = [
  ...SITUATION_HUB_STATES.map(state => ({
    value: state.code.toLowerCase(),
    label: state.name,
    config: state.code === "TX" ? texas : situationStateByCode[state.code],
    federalOnly: false,
    statePath: (kind: SituationKind) => situationPath(state.slug, kind),
  })),
  { value: "other", label: "Another state (federal + FICA only)", config: federalOnly, federalOnly: true, statePath: () => null },
];

export const NATIONAL_DEFAULT_STATE = "other";
