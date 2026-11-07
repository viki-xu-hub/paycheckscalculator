import { StateDependentsPage, situationMetadata } from "../components/StateSituationPages";

export const metadata = situationMetadata("NY", "dependents");

export default function NewYorkPaycheckCalculatorWithDependents() {
  return <StateDependentsPage code="NY" />;
}
