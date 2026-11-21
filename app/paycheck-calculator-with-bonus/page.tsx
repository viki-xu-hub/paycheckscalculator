import { NationalSituationPage, nationalSituationMetadata } from "../components/NationalSituationPages";

export const metadata = nationalSituationMetadata("bonus");

export default function PaycheckCalculatorWithBonus() {
  return <NationalSituationPage kind="bonus" />;
}
