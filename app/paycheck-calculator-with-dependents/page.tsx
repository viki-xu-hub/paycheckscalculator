import { NationalSituationPage, nationalSituationMetadata } from "../components/NationalSituationPages";

export const metadata = nationalSituationMetadata("dependents");

export default function PaycheckCalculatorWithDependents() {
  return <NationalSituationPage kind="dependents" />;
}
