
import { useMemo, useState } from "react";
import courseGroups from "../../data/UniversityCourseStructure.js";

const REFERENCE_YEAR = "2025/26";

function getScenarioData(course, scenario) {
  if (scenario === "budget") {
    return course.budgetScenario;
  }

  return course.annualData[scenario];
}

function ContributionMarginAnalysis({
  comparisonScenario,
  setComparisonScenario,
  selectedGroup,
  selectedCourse
}) {
  const [sortMetric, setSortMetric] = useState("margin");

  const selectedGroupIds =
    selectedGroup === "all" ? [] : selectedGroup.split(",");

  const selectedCourseIds =
    selectedCourse === "all" ? [] : selectedCourse.split(",");

  const courses = useMemo(() => {
    return courseGroups
      .filter(group =>
        selectedGroup === "all" ||
        selectedGroupIds.includes(group.id)
      )
      .flatMap(group =>
        group.courses
          .filter(course =>
            selectedCourse === "all" ||
            selectedCourseIds.includes(course.id)
          )
          .map(course => {
            const actual = getScenarioData(course, REFERENCE_YEAR);
            const comparison = getScenarioData(
              course,
              comparisonScenario
            );

            const actualMargin =
              actual.revenue - actual.teachingCosts;

            const comparisonMargin =
              comparison.revenue - comparison.teachingCosts;

            const actualMarginPercent =
              actual.revenue === 0
                ? 0
                : (actualMargin / actual.revenue) * 100;

            const comparisonMarginPercent =
              comparison.revenue === 0
                ? 0
                : (comparisonMargin / comparison.revenue) * 100;

            return {
              id: course.id,
              name: course.name,
              actualMargin,
              actualMarginPercent,
              comparisonMargin,
              comparisonMarginPercent,
              deltaMarginPercent:
                actualMarginPercent - comparisonMarginPercent
            };
          })
      );
  }, [
    comparisonScenario,
    selectedGroup,
    selectedCourse
  ]);

  const ranking = [...courses].sort((a, b) =>
    sortMetric === "margin"
      ? b.actualMarginPercent - a.actualMarginPercent
      : b.deltaMarginPercent - a.deltaMarginPercent
  );

 

  const maxAbsoluteDelta = Math.max(
    1,
    ...ranking.map(course =>
      Math.abs(course.deltaMarginPercent)
    )
  );

  const singleCourseSelected = selectedCourseIds.length === 1;
  const multipleCoursesSelected = selectedCourseIds.length > 1;
  const selectedGroups = courseGroups.filter(group =>
  selectedGroup === "all" || selectedGroupIds.includes(group.id)
);

const courseScopeLabel =
  selectedCourse !== "all"
    ? "Selected courses"
    : selectedGroup === "all"
      ? "All courses"
      : selectedGroups.length === 1
        ? `All courses · ${selectedGroups[0].name}`
        : "All courses in selected groups";

  return (
    <section className="cm-analysis">
      <div className="cm-header">
  <div>
    <p className="eyebrow">FINANCIAL PERFORMANCE</p>

    <h3>Contribution Margin Analysis</h3>

    <p>
      Comparing contribution margin performance across
      academic scenarios.
    </p>

    <div className="cm-course-scope">
      {courseScopeLabel}
    </div>
  </div>
</div>

      

      <div className="cm-ranking-header">
        <div>
          <h4>Course profitability ranking</h4>
          <p>
            Select one course to highlight it. Select multiple
            courses to filter the ranking.
          </p>
        </div>

        <div className="cm-sort-selector">
          <label htmlFor="cm-sort">SORT BY</label>
          <select
            id="cm-sort"
            value={sortMetric}
            onChange={event => setSortMetric(event.target.value)}
          >
            <option value="margin">Margin %</option>
            <option value="delta">Δ Margin %</option>
          </select>
        </div>
      </div>

      <div className="cm-ranking">
        {ranking.map((course, index) => {
          const highlighted =
            singleCourseSelected &&
            selectedCourseIds.includes(course.id);

          const delta = course.deltaMarginPercent;

          return (
            <div
  key={course.id}
  className="cm-ranking-row"
>
              <div className="cm-course-name">
                <span className="cm-rank">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{course.name}</span>
              </div>

              <div className="cm-bar-area">
                {sortMetric === "margin" ? (
                  <div className="cm-bar-track">
                    <div
                      className="cm-bar"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, course.actualMarginPercent)
                        )}%`
                      }}
                    />
                  </div>
                ) : (
                  <div className="cm-diverging-track">
  <div className="cm-zero-line" />

  <div
    className={`cm-delta-stem ${
      delta > 0
        ? "positive"
        : delta < 0
          ? "negative"
          : "neutral"
    }`}
    style={{
      left: `${Math.min(
        50,
        50 + (delta / maxAbsoluteDelta) * 50
      )}%`,
      width: `${Math.abs(delta / maxAbsoluteDelta) * 50}%`
    }}
  />

  <div
    className={`cm-delta-pin ${
      delta > 0
        ? "positive"
        : delta < 0
          ? "negative"
          : "neutral"
    }`}
    style={{
      left: `${50 + (delta / maxAbsoluteDelta) * 50}%`
    }}
  />
</div>
                )}
              </div>

              <strong className="cm-value">
                {sortMetric === "margin"
                  ? `${course.actualMarginPercent.toFixed(0)}%`
                  : `${delta > 0 ? "+" : ""}${delta.toFixed(0)} pp`}
              </strong>
            </div>
          );
        })}

        {ranking.length === 0 && (
          <p className="cm-empty">
            No courses match the selected filters.
          </p>
        )}
      </div>

      <p className="cm-footnote">
        {sortMetric === "margin"
          ? "Bars represent Actual 2025/26 contribution margin percentages."
          : `Bars represent the difference in percentage points between Actual 2025/26 and ${
              comparisonScenario === "budget"
                ? "Budget 2025/26"
                : "Previous Year 2024/25"
            }.`}
      </p>
    </section>
  );
}

export default ContributionMarginAnalysis;
