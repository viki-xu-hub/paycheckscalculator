import { StateDependentsPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("CA", "dependents");

export default function CaliforniaPaycheckCalculatorWithDependents() {
  return <StateDependentsPage code="CA" />;
}
