
import { years, businessUnits, ebitda } from "../../../data/energyData";
import BusinessUnitEbitdaChart from "./BusinessUnitEbitdaChart";

const unitLabels = [
  { key: "market", label: "Market" },
  { key: "generationTrading", label: "Generation & Trading" },
  { key: "smartInfrastructures", label: "Smart Infrastructures" },
  { key: "environment", label: "Environment" },
];

function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function BusinessUnitAnalysis() {
  const previousIndex = years.length - 2;
  const currentIndex = years.length - 1;
  const corporateChange =
  businessUnits.corporate[currentIndex] -
  businessUnits.corporate[previousIndex];

  const marketShare = (index) =>
    (businessUnits.market[index] / ebitda.operatingUnits[index]) * 100;

  return (
    <section className="energy-section business-unit-analysis">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">02 — BUSINESS UNIT CONTRIBUTION</span>

        <h3>The growing weight of Market</h3>

        <p>
          Market is becoming an increasingly important contributor
          to the Group's operating performance.
        </p>
      </div>

      <div className="energy-comparison">
        <div className="energy-comparison-item">
          <span className="energy-kpi-label">MARKET SHARE · 2024</span>
          <strong>{marketShare(previousIndex).toFixed(1).replace(".", ",")}%</strong>
        </div>

        <div className="energy-comparison-item">
          <span className="energy-kpi-label">MARKET SHARE · 2025</span>
          <strong>{marketShare(currentIndex).toFixed(1).replace(".", ",")}%</strong>
        </div>
      </div>

      <div className="energy-data-table-wrapper">
        <table className="energy-data-table">
          <thead>
            <tr>
              <th>Business Unit</th>
              <th>2024</th>
              <th>2025</th>
              <th>Change</th>
            </tr>
          </thead>

          <tbody>
            {unitLabels.map((unit) => {
              const previous = businessUnits[unit.key][previousIndex];
              const current = businessUnits[unit.key][currentIndex];
              const change = current - previous;

              return (
                <tr key={unit.key}>
                  <td>{unit.label}</td>
                  <td>{formatNumber(previous)}</td>
                  <td>{formatNumber(current)}</td>
                  <td className={change >= 0 ? "positive" : "negative"}>
                    {change > 0 ? "+" : ""}
                    {formatNumber(change)}
                  </td>
                </tr>
              );
            })}

            <tr className="energy-table-total">
              <td>Operating BU total</td>
              <td>{formatNumber(ebitda.operatingUnits[previousIndex])}</td>
              <td>{formatNumber(ebitda.operatingUnits[currentIndex])}</td>
              <td className="positive">
                +{formatNumber(
                  ebitda.operatingUnits[currentIndex] -
                  ebitda.operatingUnits[previousIndex]
                )}
              </td>
            </tr>

            <tr>
              <td>Corporate</td>
              <td>{formatNumber(businessUnits.corporate[previousIndex])}</td>
              <td>{formatNumber(businessUnits.corporate[currentIndex])}</td>
              <td className={corporateChange >= 0 ? "positive" : "negative"}>
  {corporateChange > 0 ? "+" : ""}
  {formatNumber(corporateChange)}
</td>
            </tr>

            <tr className="energy-table-total">
              <td>Group EBITDA</td>
              <td>{formatNumber(ebitda.group[previousIndex])}</td>
              <td>{formatNumber(ebitda.group[currentIndex])}</td>
              <td className="positive">
                +{formatNumber(
                  ebitda.group[currentIndex] - ebitda.group[previousIndex]
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="energy-section-caption">
        EBITDA in € million. Corporate costs are excluded from operating BU shares.
      </p>
      <div className="energy-chart-section">
  <h4>EBITDA evolution by Business Unit</h4>

  <p>
    Comparing the contribution of each business unit over time.
  </p>

  <BusinessUnitEbitdaChart />
</div>
    </section>
  );
}

export default BusinessUnitAnalysis;
