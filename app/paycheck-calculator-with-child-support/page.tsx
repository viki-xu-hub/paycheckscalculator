import { NationalSituationPage, nationalSituationMetadata } from "../components/NationalSituationPages";

export const metadata = nationalSituationMetadata("child-support");

export default function PaycheckCalculatorWithChildSupport() {
  return <NationalSituationPage kind="child-support" />;
}
