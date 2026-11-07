import { StateChildSupportPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("CA", "child-support");

export default function CaliforniaPaycheckCalculatorWithChildSupport() {
  return <StateChildSupportPage code="CA" />;
}
