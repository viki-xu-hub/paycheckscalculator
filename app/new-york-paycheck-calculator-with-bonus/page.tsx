import { StateBonusPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("NY", "bonus");

export default function NewYorkPaycheckCalculatorWithBonus() {
  return <StateBonusPage code="NY" />;
}
