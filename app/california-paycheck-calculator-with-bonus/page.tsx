import { StateBonusPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("CA", "bonus");

export default function CaliforniaPaycheckCalculatorWithBonus() {
  return <StateBonusPage code="CA" />;
}
