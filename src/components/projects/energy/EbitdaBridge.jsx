
import { groupEbitdaBridge } from "../../../data/energyData";
import GroupEbitdaBridgeChart from "./GroupEbitdaBridgeChart";


function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function EbitdaBridge() {
  const opening = groupEbitdaBridge[0].value;
  const closing = groupEbitdaBridge[groupEbitdaBridge.length - 1].value;

  const variation = closing - opening;
  const marketContribution = groupEbitdaBridge.find(
    (item) => item.label === "Mercato"
  ).value;

  const otherContribution = variation - marketContribution;

  return (
    <section className="energy-section ebitda-bridge">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">03 — EBITDA GROWTH DRIVERS</span>

        <h3>Without Market, there is no record</h3>

        <p>
          Market accounts for almost all of the Group's EBITDA increase.
          The contribution from the remaining businesses is marginal.
        </p>
      </div>

      <div className="energy-bridge-summary">
        <div>
          <span className="energy-kpi-label">GROUP EBITDA CHANGE</span>
          <strong>+{formatNumber(variation)} M€</strong>
        </div>

        <div>
          <span className="energy-kpi-label">MARKET CONTRIBUTION</span>
          <strong>+{formatNumber(marketContribution)} M€</strong>
        </div>

        <div>
          <span className="energy-kpi-label">REMAINING GROUP</span>
          <strong>
            {otherContribution > 0 ? "+" : ""}
            {formatNumber(otherContribution)} M€
          </strong>
        </div>
      <div className="energy-chart-section">
  <h4>Group EBITDA growth bridge</h4>

  <p>
    Breakdown of the contribution from each business unit
    to the Group EBITDA change between 2024 and 2025.
  </p>

  <GroupEbitdaBridgeChart />
</div>
      </div>

      

      <p className="energy-section-caption">
        Contribution to the change in Group EBITDA, 2024–2025.
        Values in € million.
      </p>
    </section>
  );
}

export default EbitdaBridge;
