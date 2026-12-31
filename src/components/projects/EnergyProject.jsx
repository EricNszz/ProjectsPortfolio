
import { lazy, Suspense, useState, useEffect } from "react";

import EnergyHeader from "./energy/EnergyHeader";

import "./energy/energy.css";

const EnergyProjectContent = lazy(() =>
  import("./EnergyProjectContent.jsx")
);

function EnergyProject() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [showDesktopNotice, setShowDesktopNotice] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;

    const isMobile = window.matchMedia("(max-width: 700px)").matches;

    const noticeDismissed =
      sessionStorage.getItem("energy-desktop-notice-dismissed") === "true";

    if (isMobile && !noticeDismissed) {
      setShowDesktopNotice(true);
    }
  }, [isExpanded]);

  const closeDesktopNotice = () => {
    setShowDesktopNotice(false);
    sessionStorage.setItem("energy-desktop-notice-dismissed", "true");
  };

  function handleToggle() {
    if (!hasOpened) {
      setHasOpened(true);
    }

    setIsExpanded(current => !current);
  }

  return (
    <section
      className={`energy-project ${
        isExpanded ? "expanded" : "collapsed"
      }`}
    >
      <div className="energy-panel-header">
        <EnergyHeader />

        <button
          className={`energy-panel-toggle ${
            isExpanded ? "is-open" : ""
          }`}
          onClick={handleToggle}
          aria-expanded={isExpanded}
          aria-controls="energy-panel-content"
        >
          <span>
            {isExpanded ? "Collapse case study" : "Explore the case study"}
          </span>

          <span
            className={`energy-toggle-icon ${
              isExpanded ? "rotated" : ""
            }`}
          >
            ↓
          </span>
        </button>
      </div>

      {showDesktopNotice && (
        <div
          className="energy-notice-overlay"
          onClick={closeDesktopNotice}
        >
          <div
            className="energy-notice"
            role="dialog"
            aria-modal="true"
            aria-labelledby="energy-notice-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="energy-notice-close"
              onClick={closeDesktopNotice}
              aria-label="Close notice"
            >
              ×
            </button>

            <span className="energy-notice-eyebrow">
              A BETTER EXPERIENCE
            </span>

            <h3 id="energy-notice-title">
              Explore this project on desktop.
            </h3>

            <p>
              This project includes interactive visualizations and detailed
              analyses best experienced on a larger screen.
            </p>

            <button
              className="energy-notice-button"
              onClick={closeDesktopNotice}
            >
              Continue on mobile
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {hasOpened && (
        <div
          className="energy-panel-content"
          id="energy-panel-content"
          hidden={!isExpanded}
        >
          <Suspense
            fallback={
              <div className="energy-loading">
                Loading analysis...
              </div>
            }
          >
            <EnergyProjectContent />
          </Suspense>
        </div>
      )}
    </section>
  );
}

export default EnergyProject;
