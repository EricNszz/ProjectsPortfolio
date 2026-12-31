
import EbitdaOverview from "./energy/EbitdaOverview";
import BusinessUnitAnalysis from "./energy/BusinessUnitAnalysis";
import EbitdaBridge from "./energy/EbitdaBridge";
import MarketAnalysis from "./energy/MarketAnalysis";
import CustomerAnalysis from "./energy/CustomerAnalysis";
import ManagementConclusion from "./energy/ManagementConclusion";

function EnergyProjectContent() {
  return (
    <>
      <EbitdaOverview />
      <BusinessUnitAnalysis />
      <EbitdaBridge />
      <MarketAnalysis />
      <CustomerAnalysis />
      <ManagementConclusion />
    </>
  );
}

export default EnergyProjectContent;
