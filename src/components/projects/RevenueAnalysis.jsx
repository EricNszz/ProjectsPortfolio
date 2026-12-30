import { useState } from "react";
import { scaleLinear, max } from "d3";

import courseGroups from "../../data/UniversityCourseStructure.js";

function RevenueAnalysis({
  selectedYear,
  comparisonYear,
  selectedGroup,
  selectedCourse
}) {
const [expandedGroups, setExpandedGroups] = useState([]);

  

  // AGGREGATE COURSE VALUES

// AGGREGATE COURSE VALUES — GLOBAL FILTERS


const groups = courseGroups
  .map((group) => {
    const filteredCourses = group.courses.filter((course) => {
      const selectedGroups =
        selectedGroup === "all" ? [] : selectedGroup.split(",");

      const selectedCourses =
        selectedCourse === "all" ? [] : selectedCourse.split(",");

      const matchesGroup =
        selectedGroup === "all" || selectedGroups.includes(group.id);

      const matchesCourse =
        selectedCourse === "all" || selectedCourses.includes(course.id);

      return matchesGroup && matchesCourse;
    });

    if (filteredCourses.length === 0) return null;

    const courses = filteredCourses.map((course) => {
      const reference = course.annualData[selectedYear];

      const comparison =
        comparisonYear === "budget"
          ? course.budgetScenario
          : course.annualData[comparisonYear];

      const delta = reference.revenue - comparison.revenue;

      return {
        ...course,
        comparison: comparison.revenue,
        reference: reference.revenue,
        budget: comparison.revenue,
        actual: reference.revenue,
        delta,
        deltaPercent: comparison.revenue !== 0
          ? (delta / comparison.revenue) * 100
          : 0,

        volumeEffect:
          comparison.averageTuition *
          (reference.enrolledStudents - comparison.enrolledStudents),

        priceEffect:
          comparison.enrolledStudents *
          (reference.averageTuition - comparison.averageTuition),

        interactionEffect:
          (reference.averageTuition - comparison.averageTuition) *
          (reference.enrolledStudents - comparison.enrolledStudents)
      };
    });

    const comparison = courses.reduce(
      (sum, course) => sum + course.comparison, 0
    );

    const reference = courses.reduce(
      (sum, course) => sum + course.reference, 0
    );

    const delta = reference - comparison;

    return {
      ...group,
      courses,
      comparison,
      reference,
      budget: comparison,
      actual: reference,
      delta,
      deltaPercent: comparison !== 0
        ? (delta / comparison) * 100
        : 0,

      volumeEffect: courses.reduce(
        (sum, course) => sum + course.volumeEffect, 0
      ),
      priceEffect: courses.reduce(
        (sum, course) => sum + course.priceEffect, 0
      ),
      interactionEffect: courses.reduce(
        (sum, course) => sum + course.interactionEffect, 0
      )
    };
  })
  .filter(Boolean);


   

  // GRAND TOTAL


const total = groups.reduce(
  (result, group) => ({
    comparison: result.comparison + group.comparison,
    reference: result.reference + group.reference,
    volumeEffect: result.volumeEffect + group.volumeEffect,
    priceEffect: result.priceEffect + group.priceEffect,
    interactionEffect: result.interactionEffect + group.interactionEffect
  }),
  {
    comparison: 0,
    reference: 0,
    volumeEffect: 0,
    priceEffect: 0,
    interactionEffect: 0
  }
);

total.budget = total.comparison;
total.actual = total.reference;
total.delta = total.reference - total.comparison;

total.deltaPercent = total.comparison !== 0
  ? (total.delta / total.comparison) * 100
  : 0;

// ANALYSIS TOTAL — GLOBAL FILTERS

const analysisTotal = total;
const comparisonLabel =
  comparisonYear === "budget"
    ? "Budget · 2025/26"
    : comparisonYear;
// REVENUE DECOMPOSITION RECONCILIATION

const decompositionTotal =
  analysisTotal.volumeEffect +
  analysisTotal.priceEffect +
  analysisTotal.interactionEffect;

const decompositionDifference =
  analysisTotal.delta - decompositionTotal;

const decompositionIsBalanced =
  Math.abs(decompositionDifference) < 0.01;

// SHARED SCALES

const allRows = [
  total,
  ...groups,
  ...groups.flatMap((group) => group.courses)
];

const maxDelta = max(allRows, (row) => Math.abs(row.delta)) || 1;

const maxPercent = max(
  allRows,
  (row) => Math.abs(row.deltaPercent)
) || 1;

const deltaScale = scaleLinear()
  .domain([-maxDelta, maxDelta])
  .range([20, 80]);

const percentScale = scaleLinear()
  .domain([-maxPercent, maxPercent])
  .range([0, 100]);

const zeroPosition = deltaScale(0);
const percentZeroPosition = percentScale(0);

  // EXPANSION

  const allExpanded = groups.every((group) =>
    expandedGroups.includes(group.id)
  );

  function toggleAll() {
    setExpandedGroups(
      allExpanded ? [] : groups.map((group) => group.id)
    );
  }

  function toggleGroup(id) {
    setExpandedGroups((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  


  // FORMATTERS

const numberFormatter = new Intl.NumberFormat("it-IT", {
  useGrouping: true,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

function formatKEuro(value) {
  return numberFormatter.format(Math.round(value / 1000));
}

function formatDelta(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatKEuro(Math.abs(value))}`;
}

function formatPercent(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(1).replace(".", ",")}%`;
}
function formatEffect(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatKEuro(Math.abs(value))}`;
}

  // DELTA BAR

 function DeltaBar({ value }) {
  const position = deltaScale(value);
  const left = Math.min(zeroPosition, position);
  const width = Math.abs(position - zeroPosition);

  // Positivo: etichetta a destra.
  // Negativo: etichetta a sinistra.
  const labelOnRight = value >= 0;

  return (
    <div className="financial-delta-cell">
      <div className="financial-delta-track">
        <span
          className="financial-zero-line"
          style={{ left: `${zeroPosition}%` }}
        />

        <span
          className={`financial-delta-bar ${
            value >= 0 ? "positive" : "negative"
          }`}
          style={{ left: `${left}%`, width: `${width}%` }}
        />
      </div>

      <span
        className={`financial-delta-value ${
          labelOnRight ? "label-right" : "label-left"
        }`}
        style={{ left: `${position}%` }}
      >
        {formatDelta(value)}
      </span>
    </div>
  );
}

  // PERCENTAGE PIN

 function PercentPin({ value }) {
  const position = percentScale(value);
  const left = Math.min(percentZeroPosition, position);
  const width = Math.abs(position - percentZeroPosition);

  return (
  <div className="financial-percent-cell">
    <div className="financial-percent-track">
      <span
        className="financial-zero-line"
        style={{ left: `${percentZeroPosition}%` }}
      />
      <span
        className={`financial-percent-bar ${value >= 0 ? "positive" : "negative"}`}
        style={{ left: `${left}%`, width: `${width}%` }}
      />
      <span
        className="financial-percent-pin"
        style={{ left: `${position}%` }}
      />
    </div>
    <span
      className={`financial-percent-value ${value >= 0 ? "positive" : "negative"}`}
      style={{ left: `${position}%` }}
    >
      {formatPercent(value)}
    </span>
  </div>
);
}

  // TABLE ROW

  function FinancialRow({ row, type, onClick, expanded }) {
    

    return (
      <div
        className={`financial-row financial-row-${type}`}
        onClick={onClick}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        aria-expanded={onClick ? expanded : undefined}
      >
        <span className="financial-name">
          {type !== "total" && (
            <span className="financial-toggle">
              {type === "group" ? (expanded ? "−" : "+") : ""}
            </span>
          )}

          {row.name}
        </span>

        <span className="financial-number">{formatKEuro(row.budget)}</span>
<span className="financial-number">{formatKEuro(row.actual)}</span>

        <DeltaBar value={row.delta} />

        <PercentPin value={row.deltaPercent} />
      </div>
    );
  }
// REVENUE DECOMPOSITION


function RevenueDecomposition() {
  const effects = [
    {
      id: "volume",
      label: "Volume Effect",
      description: "Impact of student population changes",
      value: analysisTotal.volumeEffect
    },
    {
      id: "price",
      label: "Price Effect",
      description: "Impact of average tuition changes",
      value: analysisTotal.priceEffect
    },
    {
      id: "interaction",
      label: "Interaction Effect",
      description: "Combined impact of price and volume changes",
      value: analysisTotal.interactionEffect
    }
  ];

  const maxEffect = Math.max(
    ...effects.map((effect) => Math.abs(effect.value)),
    1
  );

 
  

  return (
    <div className="revenue-decomposition">

      <div className="decomposition-heading">
        <div>
          <p className="chart-eyebrow">REVENUE DRIVERS</p>
          <h4>What explains the change?</h4>
          <p>
            Revenue decomposition between {comparisonLabel} and {selectedYear}.
          </p>
        </div>

        <div className="decomposition-total">
          <span>Total Δ Revenue</span>
          <strong>{formatEffect(analysisTotal.delta)} K€</strong>
        </div>
      </div>



      {/* EFFECTS */}

      <div className="decomposition-effects">
        {effects.map((effect) => (
          <div className="decomposition-effect" key={effect.id}>
            <div className="decomposition-effect-info">
              <strong>{effect.label}</strong>
              <span>{effect.description}</span>
            </div>

            <div className="decomposition-bar-area">
              <div className="decomposition-track">
                <div
                  className={`decomposition-bar ${
                    effect.value >= 0 ? "positive" : "negative"
                  }`}
                  style={{
                    width: `${Math.abs(effect.value) / maxEffect * 100}%`
                  }}
                />
              </div>

              <strong
                className={
                  effect.value >= 0 ? "positive-text" : "negative-text"
                }
              >
                {formatEffect(effect.value)} K€
              </strong>
            </div>
          </div>
        ))}
      </div>

      {/* RECONCILIATION */}

      <div className="decomposition-reconciliation">
        <span>Reconciliation</span>

        <strong className={decompositionIsBalanced ? "balanced" : "unbalanced"}>
          {decompositionIsBalanced
            ? "✓ Fully reconciled"
            : `Difference: ${formatEffect(decompositionDifference)} K€`}
        </strong>
      </div>

      <div className="decomposition-formula">
        <span>Volume</span>
        <span>+</span>
        <span>Price</span>
        <span>+</span>
        <span>Interaction</span>
        <span>=</span>
        <strong>Δ Revenue</strong>
      </div>

    </div>
  );
}
  return (
    <section className="revenue-analysis">

      <div className="chart-heading">
        <div>
          <p className="chart-eyebrow">
            02 — FINANCIAL PERFORMANCE
          </p>

          <h3>Revenue performance</h3>

          <p>
            Revenue breakdown by course type and academic programme.
          </p>
        </div>
      </div>
<p className="financial-unit">FIGURES IN K€</p>
      <div className="financial-table">
        {/* TOOLBAR */}

        <div className="financial-toolbar">
          <button onClick={toggleAll}>
            {allExpanded ? "− Collapse All" : "+ Expand All"}
          </button>

        
        </div>

        {/* COLUMN HEADERS */}

       <div className="financial-row financial-header">
  <span>Course / category</span>
  <span>{comparisonLabel}</span>
  <span>{selectedYear}</span>
  <span>Δ Revenue</span>
  <span>Δ %</span>
</div>

        {/* GRAND TOTAL */}

        <FinancialRow
          row={{ ...total, name: "TOTAL REVENUE" }}
          type="total"
        />

        {/* GROUPS */}

        {groups.map((group) => {
          const expanded = expandedGroups.includes(group.id);

          return (
            <div className="financial-group" key={group.id}>

              <FinancialRow
                row={group}
                type="group"
                expanded={expanded}
                onClick={() => toggleGroup(group.id)}
              />

              {expanded && group.courses.map((course) => (
                <FinancialRow
                  key={course.id}
                  row={course}
                  type="course"
                />
              ))}

            </div>
          );
        })}

      </div>
<RevenueDecomposition />
      <p className="chart-source">
        Source: Illustrative academic revenue comparison
      </p>

    </section>
  );
}

export default RevenueAnalysis;