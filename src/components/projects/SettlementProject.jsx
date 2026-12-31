
import { lazy, Suspense, useState } from "react";

import "./settlement/settlement.css";

const SettlementWorkstation = lazy(() =>
  import("./settlement/workstation/SettlementWorkstation")
);

function SettlementProject() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  function handleToggle() {
    if (!hasOpened) {
      setHasOpened(true);
    }

    setIsExpanded(current => !current);
  }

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
          className={`settlement-panel-toggle ${
            isExpanded ? "is-open" : ""
          }`}
          onClick={handleToggle}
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

      {hasOpened && (
        <div
          id="settlement-panel-content"
          className="settlement-panel-content"
          hidden={!isExpanded}
        >
          <Suspense
            fallback={
              <div className="settlement-loading">
                Loading workstation...
              </div>
            }
          >
            <SettlementWorkstation
              onExit={() => setIsExpanded(false)}
            />
          </Suspense>
        </div>
      )}
    </section>
  );
}

export default SettlementProject;
