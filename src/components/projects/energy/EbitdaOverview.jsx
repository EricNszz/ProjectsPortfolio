import { years, ebitda } from "../../../data/energyData";
import GroupEbitdaChart from "./GroupEbitdaChart";

function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function EbitdaOverview() {
  const currentYearIndex = years.length - 1;
  const previousYearIndex = currentYearIndex - 1;

  const currentEbitda = ebitda.group[currentYearIndex];
  const previousEbitda = ebitda.group[previousYearIndex];

  const variation = currentEbitda - previousEbitda;
  const variationPercent = (variation / previousEbitda) * 100;

  return (
    <section className="energy-section ebitda-overview">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">
          01 — GROUP PERFORMANCE
        </span>

        <h3>A record-breaking EBITDA</h3>

        <p>
          In 2025, Alfa Energia achieves its highest operating result
          over the period under review.
        </p>
      </div>

      <div className="energy-kpi">
        <span className="energy-kpi-label">
          GROUP EBITDA · 2025
        </span>

        <GroupEbitdaChart />

        <strong className="energy-kpi-value">
          {formatNumber(currentEbitda)} M€
        </strong>

        <div className="energy-kpi-variation">
          <span>
            +{formatNumber(variation)} M€
          </span>

          <span>
            (+{variationPercent.toFixed(1).replace(".", ",")}%)
          </span>

          <span>vs 2024</span>
        </div>
      </div>

      <p className="energy-section-caption">
        Consolidated EBITDA — figures in millions of euros.
      </p>
    </section>
  );
}

export default EbitdaOverview;