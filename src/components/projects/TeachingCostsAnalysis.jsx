
import { useMemo } from "react";
import courseGroups from "../../data/UniversityCourseStructure.js";

function TeachingCostsAnalysis({
  selectedYear,
  comparisonYear,
  selectedGroup,
  selectedCourse
}) {
  // GLOBAL FILTERS
  const availableCourses = useMemo(() => {
    const selectedGroupIds =
      selectedGroup === "all" ? [] : selectedGroup.split(",");

    const selectedCourseIds =
      selectedCourse === "all" ? [] : selectedCourse.split(",");

    return courseGroups.flatMap((group) => {
      const groupIsSelected =
        selectedGroup === "all" ||
        selectedGroupIds.includes(group.id);

      if (!groupIsSelected) return [];

      return group.courses
        .filter((course) =>
          selectedCourse === "all" ||
          selectedCourseIds.includes(course.id)
        )
        .map((course) => ({
          ...course,
          groupName: group.name
        }));
    });
  }, [selectedGroup, selectedCourse]);

  if (availableCourses.length === 0) {
    return (
      <section className="teaching-costs-analysis">
        <div className="chart-heading">
          <div>
            <p className="chart-eyebrow">
              03 — COST STRUCTURE
            </p>
            <h3>Teaching costs</h3>
            <p>No courses match the current filters.</p>
          </div>
        </div>
      </section>
    );
  }

  // SCENARIO DATA
  function getScenarioData(course, scenario) {
    if (scenario === "budget") {
      return course.budgetScenario;
    }

    return course.annualData[scenario];
  }

  // AGGREGATE COURSE DATA
  function aggregateScenario(courses, scenario) {
    const totals = courses.reduce((acc, course) => {
      const data = getScenarioData(course, scenario);

      acc.numberOfClasses += data.numberOfClasses;

      acc.totalTeachingHours +=
        data.numberOfClasses * data.hoursPerClass;

      acc.teachingCosts += data.teachingCosts;

      return acc;
    }, {
      numberOfClasses: 0,
      totalTeachingHours: 0,
      teachingCosts: 0
    });

    const hoursPerClass =
      totals.numberOfClasses > 0
        ? totals.totalTeachingHours / totals.numberOfClasses
        : 0;

    const averageHourlyCost =
      totals.totalTeachingHours > 0
        ? totals.teachingCosts / totals.totalTeachingHours
        : 0;

    return {
      numberOfClasses: totals.numberOfClasses,
      hoursPerClass,
      averageHourlyCost,
      teachingCosts: totals.teachingCosts
    };
  }

  const comparison = aggregateScenario(
    availableCourses,
    comparisonYear
  );

  const reference = aggregateScenario(
    availableCourses,
    selectedYear
  );

  const comparisonLabel =
    comparisonYear === "budget"
      ? "Budget · 2025/26"
      : comparisonYear;

  const selectedGroupIds =
  selectedGroup === "all" ? [] : selectedGroup.split(",");

const selectedCourseIds =
  selectedCourse === "all" ? [] : selectedCourse.split(",");

const selectedGroups = courseGroups.filter(group =>
  selectedGroup === "all" || selectedGroupIds.includes(group.id)
);

const selectionLabel =
  selectedCourse !== "all"
    ? "Selected courses"
    : selectedGroup === "all"
      ? "All courses"
      : selectedGroups.length === 1
        ? `All courses · ${selectedGroups[0].name}`
        : "All courses in selected groups";

  // TOTAL COST VARIATION
  const delta =
    reference.teachingCosts - comparison.teachingCosts;

  const deltaPercent =
    comparison.teachingCosts !== 0
      ? (delta / comparison.teachingCosts) * 100
      : 0;

  // DRIVER VARIATIONS
  const deltaN =
    reference.numberOfClasses - comparison.numberOfClasses;

  const deltaH =
    reference.hoursPerClass - comparison.hoursPerClass;

  const deltaW =
    reference.averageHourlyCost - comparison.averageHourlyCost;

  // THREE-FACTOR SHAPLEY DECOMPOSITION
  const effectN =
    deltaN * (
      comparison.hoursPerClass * comparison.averageHourlyCost +
      (
        deltaH * comparison.averageHourlyCost +
        comparison.hoursPerClass * deltaW
      ) / 2 +
      (deltaH * deltaW) / 3
    );

  const effectH =
    deltaH * (
      comparison.numberOfClasses * comparison.averageHourlyCost +
      (
        deltaN * comparison.averageHourlyCost +
        comparison.numberOfClasses * deltaW
      ) / 2 +
      (deltaN * deltaW) / 3
    );

  const effectW =
    deltaW * (
      comparison.numberOfClasses * comparison.hoursPerClass +
      (
        deltaN * comparison.hoursPerClass +
        comparison.numberOfClasses * deltaH
      ) / 2 +
      (deltaN * deltaH) / 3
    );

  const effects = [
    {
      id: "classes",
      label: "Number of classes",
      description: "Impact of the change in total class count",
      value: effectN
    },
    {
      id: "hours",
      label: "Average hours per class",
      description: "Impact of the change in teaching intensity",
      value: effectH
    },
    {
      id: "hourly-cost",
      label: "Average hourly cost",
      description: "Impact of the change in hourly teaching cost",
      value: effectW
    }
  ];

  const decompositionTotal =
    effectN + effectH + effectW;

  const reconciliationDifference =
    delta - decompositionTotal;

  const isReconciled =
    Math.abs(reconciliationDifference) < 0.01;

  const maxEffect = Math.max(
    ...effects.map((effect) => Math.abs(effect.value)),
    1
  );

  // FORMATTERS
  const numberFormatter = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
  useGrouping: true
});

  const integerFormatter = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 0,
  useGrouping: true
});

  const currencyFormatter = new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 1
  });

  function formatNumber(value) {
    return integerFormatter.format(value);
  }

  function formatK(value) {
    return `${numberFormatter.format(value / 1000)} K€`;
  }

  function formatSignedK(value) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${formatK(Math.abs(value))}`;
  }

  function formatSignedNumber(value) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${formatNumber(Math.abs(value))}`;
  }

  function formatPercent(value) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${numberFormatter.format(Math.abs(value))}%`;
  }

  function formatSignedCurrency(value) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${currencyFormatter.format(Math.abs(value))}`;
  }

  function getCostDirection(value) {
    if (value > 0) return "cost-increase";
    if (value < 0) return "cost-decrease";
    return "cost-neutral";
  }

  return (
    <section className="teaching-costs-analysis">

      {/* HEADER */}
      <div className="chart-heading">
        <div>
          <p className="chart-eyebrow">
            03 — COST STRUCTURE
          </p>

          <h3>Teaching costs comparison</h3>

          <p>
            Understanding how teaching costs evolve across academic years.
          </p>

          <div className="tc-course-scope">
  {selectionLabel}
</div>
        </div>
      </div>

      {/* COST COMPARISON */}
      <div className="tc-section">
        <div className="tc-section-heading">
          <div>
            <p className="chart-eyebrow">01 — COST OVERVIEW</p>
            <h4>Annual teaching costs</h4>
          </div>

          <span className="tc-unit">VALUES IN K€</span>
        </div>

        <div className="tc-comparison-grid">

          <div className="tc-year-card">
            <span className="tc-year-label">{comparisonLabel}</span>
            <strong>{formatK(comparison.teachingCosts)}</strong>
            <span className="tc-year-caption">Comparison scenario</span>
          </div>

          <div className="tc-year-card tc-year-current">
            <span className="tc-year-label">{selectedYear}</span>
            <strong>{formatK(reference.teachingCosts)}</strong>
            <span className="tc-year-caption">Reference year</span>
          </div>

        </div>

        <div className={`tc-total-delta ${getCostDirection(delta)}`}>
          <div>
            <span>Change in teaching costs</span>
            <strong>{formatSignedK(delta)}</strong>
          </div>

          <span>{formatPercent(deltaPercent)}</span>
        </div>
      </div>

      {/* COST STRUCTURE */}
      <div className="tc-section">
        <div className="tc-section-heading">
          <div>
            <p className="chart-eyebrow">02 — COST DRIVERS</p>
            <h4>Cost structure</h4>
            <p>What changed between the two scenarios?</p>
          </div>
        </div>

        <div className="tc-driver-table">

          <div className="tc-driver-header">
            <span>Driver</span>
            <span>{comparisonLabel}</span>
            <span>{selectedYear}</span>
            <span>Δ</span>
          </div>

          <div className="tc-driver-row">
            <strong>Number of classes</strong>
            <span>{formatNumber(comparison.numberOfClasses)}</span>
            <span>{formatNumber(reference.numberOfClasses)}</span>
            <span>{formatSignedNumber(deltaN)}</span>
          </div>

          <div className="tc-driver-row">
            <strong>Average hours per class</strong>
            <span>{numberFormatter.format(comparison.hoursPerClass)}</span>
            <span>{numberFormatter.format(reference.hoursPerClass)}</span>
            <span>{formatSignedNumber(deltaH)}</span>
          </div>

          <div className="tc-driver-row">
            <strong>Average hourly cost</strong>
            <span>{currencyFormatter.format(comparison.averageHourlyCost)}</span>
            <span>{currencyFormatter.format(reference.averageHourlyCost)}</span>
            <span>{formatSignedCurrency(deltaW)}</span>
          </div>

        </div>

        <p className="tc-cost-model">
          Teaching Costs = Number of classes × Average hours per class × Average hourly cost
        </p>
      </div>

      {/* SHAPLEY DECOMPOSITION */}
      <div className="tc-section tc-decomposition">
        <div className="tc-section-heading">
          <div>
            <p className="chart-eyebrow">03 — VARIANCE DECOMPOSITION</p>
            <h4>What explains the cost change?</h4>
            <p>
              Aggregate Shapley decomposition for {selectionLabel},
              comparing {comparisonLabel} with {selectedYear}.
            </p>
          </div>

          <div className={`tc-decomposition-total ${getCostDirection(delta)}`}>
            <span>Total Δ Costs</span>
            <strong>{formatSignedK(delta)}</strong>
          </div>
        </div>

        <div className="tc-effects">
          {effects.map((effect) => (
            <div className="tc-effect-row" key={effect.id}>
              <div className="tc-effect-info">
                <strong>{effect.label}</strong>
                <span>{effect.description}</span>
              </div>

              <div className="tc-effect-visual">
                <div className="tc-effect-track">
                  <div
                    className={`tc-effect-bar ${getCostDirection(effect.value)}`}
                    style={{
                      width: `${Math.abs(effect.value) / maxEffect * 100}%`
                    }}
                  />
                </div>

                <strong className={getCostDirection(effect.value)}>
                  {formatSignedK(effect.value)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        <div className="tc-reconciliation">
          <span>Reconciliation</span>

          <strong className={isReconciled ? "tc-balanced" : "tc-unbalanced"}>
            {isReconciled
              ? "✓ Fully reconciled"
              : `Difference: ${formatSignedK(reconciliationDifference)}`}
          </strong>
        </div>

        <p className="tc-method-note">
          The Shapley method distributes the interaction between the three
          aggregate drivers symmetrically, independently of the order in which
          they are considered. The effects represent an attribution of the cost
          variation, not a causal estimate.
        </p>
      </div>

      <p className="chart-source">
        Source: Illustrative teaching cost comparison
      </p>

    </section>
  );
}

export default TeachingCostsAnalysis;
