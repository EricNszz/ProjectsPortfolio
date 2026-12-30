import { useState, useEffect } from "react";
import { pie, arc } from "d3";

import experiences, { displayYears } from "../data/experience.js";

function ExperienceChart() {
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [hoveredExperience, setHoveredExperience] = useState(null);

  const totalYears = displayYears;
  const logoScales = {
  marangoni: 1.5,
  ied: 1,
  greenflex: 1,
  a2a: 1.5,
  borsa: 0.9
};
useEffect(() => {
  const logos = experiences.flatMap((experience) =>
    experience.companies.map((company) => company.logo)
  );

  logos.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}, []);

  // Fette principali: Education, Utilities, Settlement
  const slices = pie()
    .sort(null)
    .value((experience) => experience.years)(experiences);

  // Arco standard
  const createArc = arc()
    .innerRadius(85)
    .outerRadius(135)
    .padAngle(0.025)
    .cornerRadius(4);

  // Arco espanso per le sottofette aziendali
  const createCompanyArc = arc()
    .innerRadius(85)
    .outerRadius(155)
    .padAngle(0.018)
    .cornerRadius(3);

  // Calcola le sottofette all'interno dell'angolo del settore
  function getCompanySlices(slice) {
    return pie()
      .sort(null)
      .startAngle(slice.startAngle)
      .endAngle(slice.endAngle)
      .value((company) => company.years)(slice.data.companies);
  }

  function handleSelection(experience) {
  setSelectedExperience((current) =>
    current?.id === experience.id ? null : experience
  );

  const projectTargets = {
    education: "project-education",
    utilities: "project-utilities",
    settlement: "project-settlement"
  };

  const projectId = projectTargets[experience.id];

  if (projectId) {
    window.location.hash = projectId;
  }
}

  function handleHover(experience) {
    setHoveredExperience(experience);
  }

  const hoveredSlice = slices.find(
    (slice) => slice.data.id === hoveredExperience?.id
  );

  return (
    <div className="experience-chart">
      {/* INTERACTION HINT */}
      <p className="chart-instruction">
        Explore the chart — click on any segment to discover more.
      </p>
      {/* GRAFICO */}
      <div className="chart-container">
        <svg
          viewBox="0 0 380 380"
          role="img"
          aria-label="Distribuzione dei sei anni e mezzo di esperienza"
        >
          <g
            transform="translate(190, 190)"
            onMouseLeave={() => setHoveredExperience(null)}
          >
            {/* FETTE PRINCIPALI */}
            {slices.map((slice) => {
              const isSelected =
                selectedExperience?.id === slice.data.id;

              // Durante l'hover la fetta principale viene sostituita
              // dalle sottofette aziendali
              if (hoveredExperience?.id === slice.data.id) {
                return null;
              }

              return (
                <path
                  key={slice.data.id}
                  d={createArc(slice)}
                  fill={slice.data.color}
                  opacity={
                    selectedExperience && !isSelected ? 0.3 : 1
                  }
                  className="chart-slice"
                  onMouseEnter={() => handleHover(slice.data)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${slice.data.name}: ${slice.data.durationLabel}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelection(slice.data)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleSelection(slice.data);
                    }
                  }}
                />
              );
            })}

            {/* SOTTOFETTE AZIENDALI DINAMICHE */}
            {hoveredSlice &&
              getCompanySlices(hoveredSlice).map((companySlice) => {
                const company = companySlice.data;

                // Posizione del logo al centro della sottofetta
                const [logoX, logoY] = createCompanyArc.centroid(
                  companySlice
                );
const logoScale = logoScales[company.id] ?? 1;
const logoWidth = 50 * logoScale;
const logoHeight = 38 * logoScale;
                return (
                  <g key={company.id}>
                    <path
                      d={createCompanyArc(companySlice)}
                      fill={company.color}
                      className="chart-slice chart-company-slice"
                      onClick={() =>
                        handleSelection(hoveredSlice.data)
                      }
                      role="button"
                      tabIndex={0}
                      aria-label={`${company.name}: ${company.durationLabel}`}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleSelection(hoveredSlice.data);
                        }
                      }}
                    />

                   <image
  href={company.logo}
  xlinkHref={company.logo}
  x={logoX - logoWidth / 2}
  y={logoY - logoHeight / 2}
  width={logoWidth}
  height={logoHeight}
  preserveAspectRatio="xMidYMid meet"
  className="chart-company-logo"
  pointerEvents="none"
/>
                  </g>
                );
              })}

            {/* LABEL STAGE UNIVERSITARIO */}
            {slices
              .filter((slice) => slice.data.id === "settlement")
              .map((slice) => {
                const angle =
                  (slice.startAngle + slice.endAngle) / 2;

                const startRadius = 139;
                const endRadius = 155;

                const x1 = Math.sin(angle) * startRadius;
                const y1 = -Math.cos(angle) * startRadius;

                const x2 = Math.sin(angle) * endRadius;
                const y2 = -Math.cos(angle) * endRadius;

                const direction = x2 >= 0 ? 1 : -1;
                const x3 = x2 + direction * 24;
                const y3 = y2 - 10;

                return (
                  <g
                    key="settlement-label"
                    className="chart-callout"
                    pointerEvents="none"
                  >
                    <line x1={x1} y1={y1} x2={x2} y2={y2} />
                    <line x1={x2} y1={y2} x2={x3} y2={y3} />
                    <text
                      x={x3 + direction * 5}
                      y={y3 - 5}
                      textAnchor={direction === 1 ? "start" : "end"}
                    >
                      UNIVERSITY INTERNSHIP
                    </text>
                  </g>
                );
              })}

            {/* TOTALE */}
            <text className="chart-total" textAnchor="middle" y="5">
  {totalYears.toFixed(0)}+
</text>

<text className="chart-unit" textAnchor="middle" y="25">
  YEARS
</text>
          </g>
        </svg>
      </div>

      

      {/* LEGENDA */}
      <div className="experience-legend">
        <div className="legend-group">
          <br />
          <p className="legend-heading">CORE EXPERIENCE</p>

          {experiences
            .filter((experience) => experience.type === "core")
            .map((experience) => (
              <button
                key={experience.id}
                className={`legend-item ${
                  selectedExperience?.id === experience.id ? "active" : ""
                }`}
                onClick={() => handleSelection(experience)}
                onMouseEnter={() => handleHover(experience)}
                onMouseLeave={() => setHoveredExperience(null)}
              >
                <span
                  className="legend-color"
                  style={{ backgroundColor: experience.color }}
                />
                <span>{experience.name}</span>
                <strong>{experience.durationLabel}</strong>
              </button>
            ))}
        </div>

        <div className="legend-group complementary-group">
          <p className="legend-heading">ADDITIONAL EXPERIENCE</p>

          {experiences
            .filter((experience) => experience.type === "complementary")
            .map((experience) => (
              <button
                key={experience.id}
                className={`legend-item ${
                  selectedExperience?.id === experience.id ? "active" : ""
                }`}
                onClick={() => handleSelection(experience)}
                onMouseEnter={() => handleHover(experience)}
                onMouseLeave={() => setHoveredExperience(null)}
              >
                <span
                  className="legend-color"
                  style={{ backgroundColor: experience.color }}
                />
                <span>{experience.name}</span>
                <strong>{experience.durationLabel}</strong>
              </button>
            ))}
        </div>
      </div>

      

      
    </div>
  );
}

export default ExperienceChart;