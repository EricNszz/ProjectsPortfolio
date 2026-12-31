
import { lazy, Suspense, useState } from "react";

const UniversityProjectContent = lazy(() =>
  import("./UniversityProjectContent.jsx")
);

function UniversityProject() {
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
      className={`university-project ${
        isExpanded ? "expanded" : "collapsed"
      }`}
    >
      <div className="university-panel-header">
        <div className="university-header">
          <div>
            <p className="eyebrow">
              PROJECT 01 — EDUCATION
            </p>

            <h2>University Management Analytics</h2>

            <p className="energy-subtitle">
              An analytical view of academic performance,
              student population and financial results across
              three academic years.
            </p>
          </div>
        </div>

        <button
          className={`university-panel-toggle ${
            isExpanded ? "is-open" : ""
          }`}
          onClick={handleToggle}
          aria-expanded={isExpanded}
          aria-controls="university-panel-content"
        >
          <span>
            {isExpanded
              ? "Collapse case study"
              : "Explore the case study"}
          </span>

          <span
            className={`university-toggle-icon ${
              isExpanded ? "rotated" : ""
            }`}
          >
            ↓
          </span>
        </button>
      </div>

      {hasOpened && (
        <div
          id="university-panel-content"
          className="university-panel-content"
          hidden={!isExpanded}
        >
          <Suspense
            fallback={
              <div className="university-loading">
                Loading analysis...
              </div>
            }
          >
            <UniversityProjectContent />
          </Suspense>
        </div>
      )}
    </section>
  );
}

export default UniversityProject;
