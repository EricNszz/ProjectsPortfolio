
import { useState } from "react";

import RevenueAnalysis from "./RevenueAnalysis.jsx";
import universityData from "../../data/UniversityData.js";
import {
  formatNumber,
  formatCompactCurrency
} from "../../utils/formatters.js";

import EnrollmentTrend from "./EnrollmentTrend.jsx";
import courseGroups from "../../data/UniversityCourseStructure.js";
import TeachingCostsAnalysis from "./TeachingCostsAnalysis.jsx";
import ContributionMarginAnalysis from "./ContributionMarginAnalysis.jsx";


function UniversityProject() {
  const referenceYear = "2025/26";

  const [isExpanded, setIsExpanded] = useState(false);
  const [comparisonYear, setComparisonYear] = useState("2024/25");
  const [activeAnalysis, setActiveAnalysis] = useState(null);

  // Shared filters
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [contributionComparison, setContributionComparison] =
    useState("2024/25");

  const selectedGroupIds =
    selectedGroup === "all" ? [] : selectedGroup.split(",");

  const selectedCourseIds =
    selectedCourse === "all" ? [] : selectedCourse.split(",");

  const availableCourses = courseGroups
    .filter(group =>
      selectedGroup === "all" ||
      selectedGroupIds.includes(group.id)
    )
    .flatMap(group => group.courses);

  function handleGroupChange(groupId, multiSelect = false) {
    if (!multiSelect) {
      setSelectedGroup(groupId);
      setSelectedCourse("all");
      return;
    }

    setSelectedGroup(current => {
      const selected = current === "all" ? [] : current.split(",");

      const updated = selected.includes(groupId)
        ? selected.filter(id => id !== groupId)
        : [...selected, groupId];

      return updated.length === 0 ? "all" : updated.join(",");
    });

    setSelectedCourse("all");
  }

  function handleCourseChange(courseId, multiSelect = false) {
    if (!multiSelect) {
      setSelectedCourse(courseId);
      return;
    }

    setSelectedCourse(current => {
      const selected = current === "all" ? [] : current.split(",");

      const updated = selected.includes(courseId)
        ? selected.filter(id => id !== courseId)
        : [...selected, courseId];

      return updated.length === 0 ? "all" : updated.join(",");
    });
  }

  const activeCourse = selectedCourseIds.length === 1
    ? availableCourses.find(course => course.id === selectedCourseIds[0])
    : null;

  const activeGroups = courseGroups.filter(group =>
    selectedGroupIds.includes(group.id)
  );

  const filterDescription = activeCourse
    ? activeCourse.name
    : selectedCourseIds.length > 1
      ? `${selectedCourseIds.length} courses selected`
      : selectedGroup === "all"
        ? "All university courses"
        : activeGroups.map(group => group.name).join(", ");

  // Calculate totals by academic year
  function getYearTotals(year) {
    const filteredGroups = courseGroups.filter(group =>
      selectedGroup === "all" ||
      selectedGroupIds.includes(group.id)
    );

    const filteredCourses = filteredGroups.flatMap(group =>
      group.courses.filter(course =>
        selectedCourse === "all" ||
        selectedCourseIds.includes(course.id)
      )
    );

    return filteredCourses.reduce(
      (totals, course) => {
        const data = course.annualData[year];

        totals.students += data.enrolledStudents;
        totals.revenue += data.revenue;
        totals.teachingCosts += data.teachingCosts;
        totals.contributionMargin +=
          data.revenue - data.teachingCosts;

        return totals;
      },
      {
        students: 0,
        revenue: 0,
        teachingCosts: 0,
        contributionMargin: 0
      }
    );
  }

  const referenceTotals = getYearTotals(referenceYear);

  const totalStudents = referenceTotals.students;
  const totalRevenue = referenceTotals.revenue;
  const totalTeachingCosts = referenceTotals.teachingCosts;
  const totalContributionMargin = referenceTotals.contributionMargin;

  return (
    <section
      className={`university-project ${
        isExpanded ? "expanded" : "collapsed"
      }`}
    >

      {/* PROJECT HEADER */}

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
          className="university-panel-toggle"
          onClick={() => setIsExpanded(current => !current)}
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

      {/* CASE STUDY CONTENT */}

      {isExpanded && (
        <div
          id="university-panel-content"
          className="university-panel-content"
        >

          <div className={`university-layout ${
            filtersOpen ? "filters-visible" : "filters-hidden"
          }`}>

            <div className="university-filter-column">

              <button
                type="button"
                className={`filters-toggle ${
                  filtersOpen ? "is-active" : ""
                }`}
                onClick={() => setFiltersOpen(current => !current)}
                aria-expanded={filtersOpen}
                aria-controls="university-filters"
              >
                <span>{filtersOpen ? "−" : "+"}</span>
                {filtersOpen ? "Hide filters" : "Show filters"}
              </button>

              {filtersOpen && (
                <aside
                  id="university-filters"
                  className="university-sidebar"
                >

                  <div className="sidebar-heading">
                    <span>ANALYSIS FILTERS</span>
                  </div>

                  <div className="sidebar-section">
                    <span className="sidebar-label">
                      COMPARISON YEAR
                    </span>

                    <select
                      value={comparisonYear}
                      onChange={event =>
                        setComparisonYear(event.target.value)
                      }
                      aria-label="Select comparison academic year"
                    >
                      <option value="2024/25">
                        Previous Year · 2024/25
                      </option>
                      <option value="budget">
                        Budget · 2025/26
                      </option>
                    </select>

                    <small>
                      Compared with <strong>{referenceYear}</strong>
                    </small>
                  </div>

                  <div className="sidebar-section">
                    <span className="sidebar-label">
                      COURSE CATEGORY
                    </span>

                    <div className="sidebar-options">
                      <button
                        className={`sidebar-filter-button ${
                          selectedGroup === "all" ? "is-active" : ""
                        }`}
                        onClick={() => handleGroupChange("all")}
                      >
                        All categories
                      </button>

                      {courseGroups.map(group => (
                        <button
                          key={group.id}
                          className={`sidebar-filter-button ${
                            selectedGroupIds.includes(group.id)
                              ? "is-active"
                              : ""
                          }`}
                          onClick={event =>
                            handleGroupChange(group.id, event.ctrlKey)
                          }
                        >
                          {group.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sidebar-section">
                    <span className="sidebar-label">
                      INDIVIDUAL COURSE
                    </span>

                    <div className="sidebar-options">
                      <button
                        className={`sidebar-filter-button ${
                          selectedCourse === "all" ? "is-active" : ""
                        }`}
                        onClick={() => handleCourseChange("all")}
                      >
                        All courses
                      </button>

                      {availableCourses.map(course => (
                        <button
                          key={course.id}
                          className={`sidebar-filter-button ${
                            selectedCourseIds.includes(course.id)
                              ? "is-active"
                              : ""
                          }`}
                          onClick={event =>
                            handleCourseChange(course.id, event.ctrlKey)
                          }
                        >
                          {course.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="sidebar-hint">
                    Hold Ctrl to select multiple categories or courses.
                  </p>

                </aside>
              )}

            </div>

            <main className="university-main">
<p className="metrics-instruction">
  <span className="metrics-instruction-label">EXPLORE</span>
  <span className="metrics-instruction-text">
    Select a metric to explore its analysis
  </span>
</p>
              <div className="university-kpis">

                <button
                  className={`university-kpi interactive ${
                    activeAnalysis === "enrollment" ? "active" : ""
                  }`}
                  onClick={() =>
                    setActiveAnalysis(current =>
                      current === "enrollment" ? null : "enrollment"
                    )
                  }
                  aria-expanded={activeAnalysis === "enrollment"}
                >
                  <span>Total enrolled students</span>
                  <strong>{formatNumber(totalStudents)}</strong>
                  <small>Explore analysis <svg
    className="explore-analysis-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13 13 3" />
    <path d="M5 3h8v8" />
  </svg></small>
                </button>

                <button
                  className={`university-kpi interactive ${
                    activeAnalysis === "revenue" ? "active" : ""
                  }`}
                  onClick={() =>
                    setActiveAnalysis(current =>
                      current === "revenue" ? null : "revenue"
                    )
                  }
                  aria-expanded={activeAnalysis === "revenue"}
                >
                  <span>Total revenue</span>
                  <strong>{formatCompactCurrency(totalRevenue)}</strong>
                  <small>Explore analysis <svg
    className="explore-analysis-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13 13 3" />
    <path d="M5 3h8v8" />
  </svg></small>
                </button>

                <button
                  className={`university-kpi interactive ${
                    activeAnalysis === "teaching-costs" ? "active" : ""
                  }`}
                  onClick={() =>
                    setActiveAnalysis(current =>
                      current === "teaching-costs" ? null : "teaching-costs"
                    )
                  }
                  aria-expanded={activeAnalysis === "teaching-costs"}
                >
                  <span>Teaching Costs</span>
                  <strong>{formatCompactCurrency(totalTeachingCosts)}</strong>
                  <small>Explore analysis <svg
    className="explore-analysis-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13 13 3" />
    <path d="M5 3h8v8" />
  </svg></small>
                </button>

                <button
                  className={`university-kpi interactive ${
                    activeAnalysis === "contribution-margin" ? "active" : ""
                  }`}
                  onClick={() =>
                    setActiveAnalysis(current =>
                      current === "contribution-margin"
                        ? null
                        : "contribution-margin"
                    )
                  }
                  aria-expanded={activeAnalysis === "contribution-margin"}
                >
                  <span>Contribution Margin</span>
                  <strong>
                    {formatCompactCurrency(totalContributionMargin)}
                  </strong>
                  <small>
                    {referenceTotals.revenue !== 0
                      ? `${(
                          (totalContributionMargin / referenceTotals.revenue) *
                          100
                        ).toLocaleString("it-IT", {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1
                        })}% of revenue`
                      : "—"}
                  </small>
                  <small>Explore analysis <svg
    className="explore-analysis-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13 13 3" />
    <path d="M5 3h8v8" />
  </svg></small>
                </button>

              </div>

              {activeAnalysis === "enrollment" && (
                <EnrollmentTrend
                  referenceYear={referenceYear}
                  comparisonYear={comparisonYear}
                  selectedGroup={selectedGroup}
                  selectedCourse={selectedCourse}
                />
              )}

              {activeAnalysis === "revenue" && (
                <RevenueAnalysis
                  selectedYear={referenceYear}
                  comparisonYear={comparisonYear}
                  selectedGroup={selectedGroup}
                  selectedCourse={selectedCourse}
                />
              )}

              {activeAnalysis === "teaching-costs" && (
                <TeachingCostsAnalysis
                  selectedYear={referenceYear}
                  comparisonYear={comparisonYear}
                  selectedGroup={selectedGroup}
                  selectedCourse={selectedCourse}
                />
              )}

              {activeAnalysis === "contribution-margin" && (
                <ContributionMarginAnalysis
                  comparisonScenario={contributionComparison}
                  setComparisonScenario={setContributionComparison}
                  selectedGroup={selectedGroup}
                  selectedCourse={selectedCourse}
                />
              )}

              <p className="university-data-note">
                {universityData.source}
              </p>

            </main>
          </div>
        </div>
      )}

    </section>
  );
}

export default UniversityProject;
