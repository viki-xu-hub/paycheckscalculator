import { StateChildSupportPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("NY", "child-support");

export default function NewYorkPaycheckCalculatorWithChildSupport() {
  return <StateChildSupportPage code="NY" />;
}
