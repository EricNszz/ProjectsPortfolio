
const observations = Array.from({ length: 72 }, (_, i) => {
  const x = ((i * 37) % 72) / 71 * 100;

  const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const noise = (seed - Math.floor(seed) - 0.5) * 150;

  const trend = 65 + 0.75 * x + 0.0015 * x * x;

  return {
    x,
    y: trend + noise,
    expected: trend
  };
}).sort((a, b) => a.x - b.x);


// Classify observations according to their distance from the trend
function getObservationClass(point) {
  const deviation = Math.abs(point.y - point.expected);

  return deviation > 48
    ? "hero-insight-observation-extreme"
    : "hero-insight-observation-normal";
}


// Quantile with linear interpolation
function getQuantile(sortedValues, q) {
  if (!sortedValues.length) return 0;

  const position = (sortedValues.length - 1) * q;
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);
  const weight = position - lowerIndex;

  return (
    sortedValues[lowerIndex] * (1 - weight) +
    sortedValues[upperIndex] * weight
  );
}


// Aggregate all 72 observations into 9 groups.
// The final group also includes the observation at x = 100.
const groupedObservations = Array.from({ length: 9 }, () => []);

observations.forEach((point) => {
  const index = Math.min(8, Math.floor(point.x / (100 / 9)));
  groupedObservations[index].push(point.y);
});

const groups = groupedObservations.map((values, index) => {
  const sortedValues = [...values].sort((a, b) => a - b);

  return {
    x: (index + 0.5) * (100 / 9),
    median: getQuantile(sortedValues, 0.5),
    q1: getQuantile(sortedValues, 0.25),
    q3: getQuantile(sortedValues, 0.75)
  };
});


// Coordinates
const leftX = (value) => 30 + value * 2.45;
const rightX = (value) => 390 + value * 2.25;
const chartY = (value) => 350 - value * 0.95;


// Smooth line through group medians

function createSmoothPath(points, xScale, yScale) {
  const coords = points.map((point) => ({
    x: xScale(point.x),
    y: yScale(point.median)
  }));

  if (coords.length < 2) return "";

  let path = `M ${coords[0].x} ${coords[0].y}`;

  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;

    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return path;
}



// Interquartile band: from Q1 to Q3, not artificially centered
function createInterquartileBand(points, xScale, yScale) {
  if (!points.length) return "";

  const upper = points.map((point) => ({
    x: xScale(point.x),
    y: yScale(point.q3)
  }));

  const lower = [...points].reverse().map((point) => ({
    x: xScale(point.x),
    y: yScale(point.q1)
  }));

  return [
    `M ${upper[0].x} ${upper[0].y}`,
    ...upper.slice(1).map(
      (point) => `L ${point.x} ${point.y}`
    ),
    ...lower.map(
      (point) => `L ${point.x} ${point.y}`
    ),
    "Z"
  ].join(" ");
}


function HeroVisualization() {
  const trendPath = createSmoothPath(groups, rightX, chartY);

  const bandPath = createInterquartileBand(
    groups,
    rightX,
    chartY
  );

  // Highlight the penultimate group
  const highlight = groups[7];

  const highlightX = rightX(highlight.x);
  const highlightY = chartY(highlight.median);

  return (
    <div
      className="hero-visual"
      aria-label="Scattered data transformed into an increasing trend"
    >
      <svg
        className="hero-visual-svg"
        viewBox="0 0 640 430"
        role="img"
        aria-labelledby="hero-visual-title"
      >
        <title id="hero-visual-title">
          From scattered observations to a clearer upward trend
        </title>

        <defs>
          <marker
            id="transition-arrow"
            markerWidth="9"
            markerHeight="9"
            refX="7"
            refY="4.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d="M 0 0 L 8 4.5 L 0 9"
              fill="none"
              stroke="#7B8780"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>


       


        
{/* PHASE 1 — EXPLORE: RAW DATA */}
<g className="hero-stage hero-stage-explore">
  <text x="30" y="52" className="hero-visual-labels">
    RAW DATA
  </text>

  <g className="hero-observations">
    {observations.map((point, index) => (
      <circle
        key={index}
        cx={leftX(point.x)}
        cy={chartY(point.y)}
        r={index % 4 === 0 ? 3.2 : 2.5}
        className={`hero-observation hero-observation-${index % 3}`}
      />
    ))}
  </g>
</g>


{/* PHASE 2 — REVEAL: TRANSITION */}
<g className="hero-stage hero-stage-reveal">
  <path
    className="hero-transition"
    d="M 305 220 L 365 220"
    pathLength={1}
    markerEnd="url(#transition-arrow)"
  />
</g>


{/* PHASE 3 — UNDERSTAND: REVEALED PATTERN */}
<g className="hero-stage hero-stage-understand">
  <text x="390" y="52" className="hero-visual-labels">
    REVEALED PATTERN
  </text>

  {/* Interquartile range */}
  <path
    d={bandPath}
    className="hero-insight-band"
  />

  {/* Same observations, with reduced visual emphasis */}
  <g className="hero-insight-observations">
  {observations
    .filter(
      (point) =>
        point.x >= groups[0].x &&
        point.x <= groups[groups.length - 1].x
    )
    .map((point, index) => (
      <circle
        key={index}
        cx={rightX(point.x)}
        cy={chartY(point.y)}
        r="2.5"
        className={getObservationClass(point)}
      />
    ))}
</g>

  {/* Independent left-to-right trend animation */}
  <path
    d={trendPath}
    className="hero-insight-line"
    pathLength={1}
  />

  {/* Group medians — without endpoint markers */}
<g className="hero-group-points">
  {groups.slice(1, -1).map((group, index) => (
    <circle
      key={index}
      cx={rightX(group.x)}
      cy={chartY(group.median)}
      r="2.2"
    />
  ))}
</g>

  {/* Coral highlight */}
  <circle
  className="hero-insight-point"
  cx={highlightX}
  cy={highlightY}
  r="3.5"
/>
</g>



        {/* PROCESS TIMELINE */}
        <g className="hero-timeline">

          <line
  x1="30"
  y1="390"
  x2="620"
  y2="390"
  pathLength={1}
  className="hero-visual-progress"
/>

          <circle
            cx="30"
            cy="390"
            r="2"
            className="hero-progress-dot hero-progress-explore"
          />

          <circle
            cx="320"
            cy="390"
            r="2"
            className="hero-progress-dot hero-progress-reveal"
          />

          <circle
            cx="620"
            cy="390"
            r="2"
            className="hero-progress-dot hero-progress-understand"
          />

          <g className="hero-progress-labels">
            <text
              x="30"
              y="414"
              className="hero-progress-label hero-label-explore"
            >
              EXPLORE
            </text>

            <text
              x="320"
              y="414"
              textAnchor="middle"
              className="hero-progress-label hero-label-reveal"
            >
              REVEAL
            </text>

            <text
              x="620"
              y="414"
              textAnchor="end"
              className="hero-progress-label hero-label-understand"
            >
              UNDERSTAND
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

export default HeroVisualization;
