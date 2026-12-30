
import { useState } from "react";

import EnergyHeader from "./energy/EnergyHeader";
import EbitdaOverview from "./energy/EbitdaOverview";
import BusinessUnitAnalysis from "./energy/BusinessUnitAnalysis";
import EbitdaBridge from "./energy/EbitdaBridge";
import MarketAnalysis from "./energy/MarketAnalysis";
import CustomerAnalysis from "./energy/CustomerAnalysis";
import ManagementConclusion from "./energy/ManagementConclusion";

import "./energy/energy.css";

function EnergyProject() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className={`energy-project ${isExpanded ? "expanded" : "collapsed"}`}>

      <div className="energy-panel-header">
        <EnergyHeader />

        <button
  className={`energy-panel-toggle ${isExpanded ? "is-open" : ""}`}
  onClick={() => setIsExpanded((current) => !current)}
  aria-expanded={isExpanded}
  aria-controls="energy-panel-content"
>
  <span>
    {isExpanded ? "Collapse case study" : "Explore the case study"}
  </span>

  <span className={`energy-toggle-icon ${isExpanded ? "rotated" : ""}`}>
    ↓
  </span>
</button>
      </div>

      {isExpanded && (
        <div
          className="energy-panel-content"
          id="energy-panel-content"
        >
          <EbitdaOverview />

          <BusinessUnitAnalysis />

          <EbitdaBridge />

          <MarketAnalysis />

          <CustomerAnalysis />

          <ManagementConclusion />
        </div>
      )}

    </section>
  );
}

export default EnergyProject;
