
import { useMemo, useState } from "react";
import {
  scaleBand,
  scaleLinear,
  line,
  max
} from "d3";

import universityData from "../../data/UniversityData.js";
import courseGroups from "../../data/UniversityCourseStructure.js";
import { formatNumber } from "../../utils/formatters.js";

const MONTHS = universityData.months;


const COLORS = {
  budget: "#4A90C2",
  "2024/25": "#A6A6A6",
  "2025/26": "#B64A32"
};

// Distribuisce un totale annuale sui mesi.
// Il totale dei dodici mesi rimane sempre esatto.
function allocateMonthly(total, weights) {
  const weightSum = weights.reduce((sum, value) => sum + value, 0);

  const rawValues = weights.map(
    weight => total * weight / weightSum
  );

  const values = rawValues.map(Math.floor);

  let remainder = total - values.reduce(
    (sum, value) => sum + value, 0
  );

  const order = rawValues
    .map((value, index) => ({
      index,
      remainder: value - Math.floor(value)
    }))
    .sort((a, b) => b.remainder - a.remainder);

  for (let i = 0; i < remainder; i++) {
    values[order[i].index]++;
  }

  return values;
}

function EnrollmentTrend({
  referenceYear,
  comparisonYear,
  selectedGroup,
  selectedCourse
}) {
  const width = 850;
  const height = 500;

  const margin = { left: 65, right: 110 };


  const [selectedMonth, setSelectedMonth] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);


  

  const colors = COLORS;
const getYearLabel = (year) =>
  year === "budget" ? "Budget · 2025/26" : year;
 

  // Generazione del dettaglio mensile per singolo corso.
  const courseMonthlyData = useMemo(() => {
  const scenarios = [...new Set([comparisonYear, referenceYear])];

  return scenarios.map(scenario => {
    const courses = courseGroups.flatMap(group =>
      group.courses.map(course => {
        const annualData =
          scenario === "budget"
            ? course.budgetScenario
            : course.annualData[scenario];

        // Budget utilizza la stagionalità dell'ultimo anno effettivo.
        const weightsYear =
          scenario === "budget" ? "2025/26" : scenario;

        const monthlyValues = allocateMonthly(
          annualData.enrolledStudents,
          course.monthlyWeights[weightsYear]
        );

        return {
          id: course.id,
          groupId: group.id,
          monthlyValues
        };
      })
    );

    return { year: scenario, courses };
  });
}, [comparisonYear, referenceYear]);

  // Applica il filtro padre/figlio e aggrega i risultati.
 const chartData = useMemo(() => {
  return courseMonthlyData.map(({ year, courses }) => {
    const selectedGroups =
      selectedGroup === "all" ? [] : selectedGroup.split(",");

    const selectedCourses =
      selectedCourse === "all" ? [] : selectedCourse.split(",");

    const filteredCourses = courses.filter(course => {
      const matchesGroup =
        selectedGroup === "all" ||
        selectedGroups.includes(course.groupId);

      const matchesCourse =
        selectedCourse === "all" ||
        selectedCourses.includes(course.id);

      return matchesGroup && matchesCourse;
    });

    let cumulative = 0;

    const values = MONTHS.map((month, index) => {
      const registrations = filteredCourses.reduce(
        (sum, course) => sum + course.monthlyValues[index],
        0
      );

      cumulative += registrations;

      return {
        month,
        registrations,
        cumulative
      };
    });

    return { year, values };
  });
}, [
  courseMonthlyData,
  selectedGroup,
  selectedCourse
]);

  const monthlyMax =
    max(chartData.flatMap(series =>
      series.values.map(point => point.registrations)
    )) || 1;

  const cumulativeMax =
    max(chartData.flatMap(series =>
      series.values.map(point => point.cumulative)
    )) || 1;

  const monthlyTop = 55;
  const monthlyBottom = 210;
  const cumulativeTop = 290;
  const cumulativeBottom = 445;

  const xScale = scaleBand()
    .domain(MONTHS)
    .range([margin.left, width - margin.right])
    .padding(0.2);

  const yMonthly = scaleLinear()
    .domain([0, monthlyMax])
    .nice()
    .range([monthlyBottom, monthlyTop]);

  const yCumulative = scaleLinear()
    .domain([0, cumulativeMax])
    .nice()
    .range([cumulativeBottom, cumulativeTop]);

  const lineGenerator = line()
    .x(point => xScale(point.month) + xScale.bandwidth() / 2)
    .y(point => yCumulative(point.cumulative));

  const barWidth = xScale.bandwidth() / chartData.length;

  const activeMonth = hoveredItem?.month || selectedMonth;

  const activeMonthData = hoveredItem
  ? chartData.map(series => ({
      year: series.year,
      ...series.values.find(
        point => point.month === hoveredItem.month
      )
    }))
  : [];

  const tooltipX = hoveredItem
    ? Math.max(
        margin.left,
        Math.min(hoveredItem.x - 74, width - margin.right - 148)
      )
    : 0;

  const tooltipY = hoveredItem
    ? Math.max(65, hoveredItem.y - 58)
    : 0;

  function handleBarClick(month) {
  setSelectedMonth(month);
  setHoveredItem(null);
}

  

  function showTooltip(year, point, type, x, y) {
    setHoveredItem({
      year,
      month: point.month,
      value: type === "monthly"
        ? point.registrations
        : point.cumulative,
      type,
      x,
      y
    });
  }


  return (
    <section className="enrollment-trend">

      <div className="chart-heading">
        <div>
          <p className="chart-eyebrow">
            01 — STUDENT POPULATION
          </p>

          <h3>Enrollment dynamics</h3>

          <p>
            Monthly registrations and cumulative student population
            across academic years.
          </p>
        </div>
      </div>

      

      <div className="enrollment-chart">

        <div className="enrollment-chart-viewport">

          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Monthly registrations and cumulative student population"
          >

            {/* MONTH HIGHLIGHT */}

            {hoveredItem && (
  <rect
    x={xScale(hoveredItem.month)}
    y={35}
    width={xScale.bandwidth()}
    height={425}
    rx={5}
    className="chart-month-highlight"
  />
)}

            {/* MONTHLY REGISTRATIONS */}

            <text
              x={margin.left}
              y={25}
              className="chart-section-label"
            >
              NEW REGISTRATIONS
            </text>

            {yMonthly.ticks(4).map(tick => (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={yMonthly(tick)}
                  y2={yMonthly(tick)}
                  className="chart-grid-line"
                />

                <text
                  x={margin.left - 12}
                  y={yMonthly(tick) + 4}
                  textAnchor="end"
                  className="chart-axis-label"
                >
                  {formatNumber(tick)}
                </text>
              </g>
            ))}

            {/* REGISTRATION BARS */}

            {chartData.map((series, seriesIndex) => (
              <g key={series.year}>
                {series.values.map(point => {
                  const x =
                    xScale(point.month) + seriesIndex * barWidth;

                  const y = yMonthly(point.registrations);

                  return (
                    <rect
                      key={`${series.year}-${point.month}`}
                      x={x}
                      y={y}
                      width={barWidth - 2}
                      height={monthlyBottom - y}
                      rx={2}
                      fill={series.year === "budget" ? "#E5ECF2" : colors[series.year]}
stroke={series.year === "budget" ? "#4A90C2" : "none"}
strokeWidth={series.year === "budget" ? 1.8 : 0}
                      opacity={0.88}
                      className="registration-bar"
                      
                      onMouseEnter={() => {

                        showTooltip(
                          series.year,
                          point,
                          "monthly",
                          x + (barWidth - 2) / 2,
                          y
                        );
                      }}
                      onMouseLeave={() => {
                        setHoveredItem(current =>
                          current?.year === series.year ? null : current
                        );
                      }}
                      onClick={() =>
  handleBarClick(point.month)
}
                    />
                  );
                })}
              </g>
            ))}

            {/* MONTH LABELS */}

            {MONTHS.map(month => (
              <text
                key={`monthly-${month}`}
                x={xScale(month) + xScale.bandwidth() / 2}
                y={232}
                textAnchor="middle"
                className="chart-axis-label"
              >
                {month}
              </text>
            ))}

            {/* CUMULATIVE POPULATION */}

            <text
              id="cumulative-enrollments-label"
              x={margin.left}
              y={265}
              className="chart-section-label"
            >
              CUMULATIVE ENROLLMENTS
            </text>

            {yCumulative.ticks(4).map(tick => (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={yCumulative(tick)}
                  y2={yCumulative(tick)}
                  className="chart-grid-line"
                />

                <text
                  x={margin.left - 12}
                  y={yCumulative(tick) + 4}
                  textAnchor="end"
                  className="chart-axis-label"
                >
                  {formatNumber(tick)}
                </text>
              </g>
            ))}

            {/* CUMULATIVE LINES AND POINTS */}

{[...chartData]
  .sort((a, b) => {
    const priority = {
      budget: 1,
      "2024/25": 2,
      "2023/24": 2,
      "2025/26": 3
    };

    return (priority[a.year] || 0) - (priority[b.year] || 0);
  })
  .map((series, index, allSeries) => {
    const lastPoint = series.values[series.values.length - 1];
    const endpointY = yCumulative(lastPoint.cumulative);

    const isReference = series.year === "2025/26";

const otherSeries = allSeries.find(
  item => item.year !== series.year
);

const otherEndpointY = otherSeries
  ? yCumulative(
      otherSeries.values[otherSeries.values.length - 1].cumulative
    )
  : null;

const labelsOverlap =
  otherEndpointY !== null &&
  Math.abs(endpointY - otherEndpointY) < 20;

const labelOffset = labelsOverlap
  ? (endpointY < otherEndpointY ? -9 : 9)
  : 0;

    return (
      <g key={series.year}>
        <path
          d={lineGenerator(series.values)}
          fill="none"
          stroke={colors[series.year]}
          strokeWidth={isReference ? 3.5 : series.year === "budget" ? 2.8 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isReference ? 1 : 0.85}
          pointerEvents="none"
        />

        {series.values.map(point => {
          const x =
            xScale(point.month) + xScale.bandwidth() / 2;

          const y = yCumulative(point.cumulative);

          return (
            <circle
              key={`${series.year}-${point.month}`}
              cx={x}
              cy={y}
              r={activeMonth === point.month ? 5 : 2.5}
              fill={series.year === "budget" ? "#FFFFFF" : colors[series.year]}
stroke={colors[series.year]}
strokeWidth={series.year === "budget" ? 2 : 1.5}
              opacity={1}
              onMouseEnter={() => {
                showTooltip(series.year, point, "cumulative", x, y);
              }}
              onMouseLeave={() => {
                setHoveredItem(current =>
                  current?.year === series.year ? null : current
                );
              }}
              style={{ cursor: "pointer" }}
            />
          );
        })}

        <text
          x={xScale("Jun") + xScale.bandwidth() / 2 + 12}
          y={endpointY + 4 + labelOffset}
          className="chart-year-label"
          fill={colors[series.year]}
          fontWeight={isReference ? 700 : 500}
          opacity={1}
        >
          {getYearLabel(series.year)}
        </text>
      </g>
    );
  })}

            {/* MONTH LABELS */}

            {MONTHS.map(month => (
              <text
                key={month}
                x={xScale(month) + xScale.bandwidth() / 2}
                y={475}
                textAnchor="middle"
                className="chart-axis-label"
                fontWeight={activeMonth === month ? 700 : 400}
              >
                {month}
              </text>
            ))}

            {/* TOOLTIP */}

            {hoveredItem && (
              <g
                className="chart-tooltip"
                transform={`translate(${tooltipX}, ${tooltipY})`}
                pointerEvents="none"
              >
                <rect width="148" height="48" rx="5" />

                <text x="10" y="17" className="tooltip-year">
                  {getYearLabel(hoveredItem.year)} · {hoveredItem.month}
                </text>

                <text x="10" y="36" className="tooltip-value">
                  {formatNumber(hoveredItem.value)}
                  {hoveredItem.type === "monthly"
                    ? " registrations"
                    : " cumulative"}
                </text>
              </g>
            )}

          </svg>
        </div>
      </div>

    

      {/* MONTHLY BREAKDOWN */}

{/* MONTHLY BREAKDOWN */}

<div className="enrollment-detail">
  <div className="enrollment-detail-heading">
    <div>
      <span>MONTHLY BREAKDOWN</span>
      <strong>{hoveredItem?.month || "—"}</strong>
    </div>

    {!hoveredItem && (
      <small>Pass the mouse over a month to see details.</small>
    )}
  </div>

  <div className="enrollment-detail-grid">
    {chartData.map(series => {
      const monthData = hoveredItem
        ? series.values.find(
            point => point.month === hoveredItem.month
          )
        : null;

      return (
        <div
          key={series.year}
          className="enrollment-detail-item"
        >
          <span>
            <i style={{ background: colors[series.year] }} />
            {getYearLabel(series.year)}
          </span>

          <strong>
            {monthData
              ? formatNumber(monthData.registrations)
              : "—"}
          </strong>

          <small>
            {monthData
              ? `${formatNumber(monthData.cumulative)} cumulative`
              : "—"}
          </small>
        </div>
      );
    })}
  </div>
</div>

      <p className="chart-source">
        Source: Monthly course registrations
        allocated from annual enrollment totals
      </p>

    </section>
  );
}

export default EnrollmentTrend;
