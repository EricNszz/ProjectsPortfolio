
import {
  years,
  customers,
  customerSegmentChanges,
} from "../../../data/energyData";
import CustomerBaseChart from "./CustomerBaseChart";

import CustomerMovementChart from "./CustomerMovementChart";


function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function CustomerAnalysis() {
  const currentIndex = years.length - 1;
  const previousIndex = currentIndex - 1;

  const currentBase = customers.base[currentIndex];
  const previousBase = customers.base[previousIndex];
  const netChange = currentBase - previousBase;

  const acquired = customers.acquired;
  const lost = customers.lost;

  return (
    <section className="energy-section customer-analysis">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">05 — CUSTOMER DYNAMICS</span>

        <h3>Customers are moving in the opposite direction</h3>

        <p>
          After several years of relative stability, Alfa Energia's
          customer base contracted sharply in 2025.
        </p>
      </div>

      <div className="energy-customer-kpis">
        <div>
          <span className="energy-kpi-label">CUSTOMER BASE · 2025</span>
          <strong>{formatNumber(currentBase)}k</strong>
        </div>

        <div>
          <span className="energy-kpi-label">NET CUSTOMER CHANGE</span>
          <strong className="negative">
            {formatNumber(netChange)}k
          </strong>
        </div>

        <div>
          <span className="energy-kpi-label">CHURN RATE · 2025</span>
          <strong>{customers.churn[currentIndex].toString().replace(".", ",")}%</strong>
        </div>
      </div>

     <div className="energy-customer-history">
  <h4>Customer base evolution</h4>

  <CustomerBaseChart />
</div>

      <div className="energy-customer-movement">
  <h4>2025 customer movements</h4>

  <CustomerMovementChart />

  
</div>

      <div className="energy-customer-segments">
        <h4>Net customer change by segment</h4>

        <ul>
          {customerSegmentChanges.map((segment) => (
            <li key={segment.label}>
              <span>
                {segment.label === "Famiglie gas"
                  ? "Residential gas"
                  : segment.label === "Famiglie elettricità"
                    ? "Residential electricity"
                    : "Industrial customers"}
              </span>

              <strong className={segment.value >= 0 ? "positive" : "negative"}>
                {segment.value > 0 ? "+" : ""}
                {formatNumber(segment.value)}k
              </strong>
            </li>
          ))}
        </ul>
      </div>

      <p className="energy-section-caption">
        Customer figures in thousands. Churn rate as a percentage.
      </p>
    </section>
  );
}

export default CustomerAnalysis;
