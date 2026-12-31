
import {
  marketEbitdaBridge,
  nonRecurringItems,
} from "../../../data/energyData";
import MarketEbitdaBridgeChart from "./MarketEbitdaBridgeChart";
import NonRecurringChart from "./NonRecurringChart";

function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function MarketAnalysis() {
  const opening = marketEbitdaBridge[0].value;
  const closing = marketEbitdaBridge[marketEbitdaBridge.length - 1].value;
  const variation = closing - opening;

  const ebitdaExcludingOneOffs =
  closing - nonRecurringItems.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="energy-section market-analysis">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">04 — MARKET EBITDA DRIVERS</span>

        <h3>Growth without customer growth</h3>

        <p>
          Market EBITDA increased significantly, but the improvement
          was driven by favourable margins and non-recurring items,
          partly offset by weaker customer volumes and higher costs.
        </p>
      </div>

      <div className="energy-chart-section">
  <h4>Market EBITDA growth bridge</h4>

  <p>
    Breakdown of the factors contributing to the change
    in Market EBITDA between 2024 and 2025 (figures in M€).
  </p>

  <MarketEbitdaBridgeChart />
</div>

      <div className="energy-bridge-summary">
        <div>
          <span className="energy-kpi-label">2024 EBITDA</span>
          <strong>{formatNumber(opening)} M€</strong>
        </div>

        <div>
          <span className="energy-kpi-label">2025 EBITDA</span>
          <strong>{formatNumber(closing)} M€</strong>
        </div>

        <div>
          <span className="energy-kpi-label">YEAR-ON-YEAR CHANGE</span>
          <strong className="positive">
            +{formatNumber(variation)} M€
          </strong>
        </div>
      </div>

      

      <div className="energy-recurring-result">
        <span className="energy-kpi-label">
          MARKET EBITDA EXCLUDING NON-RECURRING ITEMS
        </span>

        <strong>{formatNumber(ebitdaExcludingOneOffs)} M€</strong>

        <p>
          Non-recurring items contributed {formatNumber(closing - ebitdaExcludingOneOffs)} M€
          to reported 2025 EBITDA.
        </p>
      </div>

      <div className="energy-non-recurring">
  <h4>Non-recurring item breakdown</h4>

  <p className="energy-chart-note">
    Contribution to 2025 Market EBITDA (€ million).
  </p>

  <NonRecurringChart />

  <div className="energy-non-recurring-total">
    <span>Total non-recurring contribution</span>
    <strong>+{formatNumber(closing - ebitdaExcludingOneOffs)} M€</strong>
  </div>
</div>

      <p className="energy-section-caption">
        EBITDA bridge from 2024 to 2025. Values in € million.
      </p>
    </section>
  );
}

export default MarketAnalysis;
