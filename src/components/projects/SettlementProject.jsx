
import { useState } from "react";

import SettlementWorkstation from "./settlement/workstation/SettlementWorkstation";

import "./settlement/settlement.css";

function SettlementProject() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      className={`settlement-project ${
        isExpanded ? "expanded" : "collapsed"
      }`}
    >
      <div className="settlement-panel-header">

        <div className="settlement-header">
          <div className="settlement-header-content">

            <span className="settlement-eyebrow">
              PROJECT 03 — SECURITIES SETTLEMENT
            </span>

            <h2>Settlement Operations & Risk Monitoring</h2>

            <p className="settlement-subtitle">
              A post-trade operational environment exploring
              settlement efficiency, fail management and
              participant risk.
            </p>

          </div>
        </div>

        <button
          className="settlement-panel-toggle"
          onClick={() => setIsExpanded((current) => !current)}
          aria-expanded={isExpanded}
          aria-controls="settlement-panel-content"
        >
          <span>
            {isExpanded ? "Collapse case study" : "Explore the case study"}
          </span>

          <span
            className={`settlement-toggle-icon ${
              isExpanded ? "rotated" : ""
            }`}
          >
            ↓
          </span>
        </button>

      </div>

      {isExpanded && (
        <div
          id="settlement-panel-content"
          className="settlement-panel-content"
        >
          <SettlementWorkstation
            onExit={() => setIsExpanded(false)}
          />
        </div>
      )}

    </section>
  );
}

export default SettlementProject;
