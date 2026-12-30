
import {
  settlementInstructions,
  markets,
  formatNumber,
  formatMillions,
  formatFinancialValue,
  projectCount,
  projectValue,
} from "../../../../data/settlementData";



const latestDay = Math.max(
  ...settlementInstructions.map((item) => item.day)
);

const dailyInstructions = settlementInstructions.filter(
  (item) => item.day === latestDay
);

const total = dailyInstructions.length;

const countStatus = (status) =>
  dailyInstructions.filter(
    (item) => item.settlementStatus === status
  ).length;

const settled = countStatus("Settled");
const pending = countStatus("Pending");
const failed = countStatus("Failed");

const unmatched = dailyInstructions.filter(
  (item) => item.matchingStatus === "Unmatched"
).length;

const openCases = dailyInstructions.filter(
  (item) => item.isOpen
).length;

const settlementRate = total ? (settled / total) * 100 : 0;

const failedInstructions = dailyInstructions.filter(
  (item) => item.settlementStatus === "Failed"
);

const failedValue = failedInstructions.reduce(
  (sum, item) => sum + item.valueM,
  0
);

const causeSummary = Object.entries(
  failedInstructions.reduce((acc, item) => {
    acc[item.failCause] = (acc[item.failCause] || 0) + 1;
    return acc;
  }, {})
)
  .map(([cause, count]) => ({ cause, count }))
  .sort((a, b) => b.count - a.count);

const marketSummary = markets.map((market) => {
  const instructions = dailyInstructions.filter(
    (item) => item.marketId === market.id
  );

  const marketSettled = instructions.filter(
    (item) => item.settlementStatus === "Settled"
  ).length;

  const marketFailed = instructions.filter(
    (item) => item.settlementStatus === "Failed"
  ).length;

  return {
    ...market,
    total: instructions.length,
    settled: marketSettled,
    failed: marketFailed,
    rate: instructions.length
      ? (marketSettled / instructions.length) * 100
      : 0,
  };
});

const projected = (value) =>
  formatNumber(Math.round(projectCount(value)));

function Metric({ label, value, detail, status = "" }) {
  return (
    <div className="overview-metric">
      <span className="overview-metric-label">{label}</span>
      <strong className={status}>{value}</strong>
      <span className="overview-metric-detail">{detail}</span>
    </div>
  );
}

export default function OperationalOverview() {
  return (
    <div className="operational-overview">

      <div className="overview-section-heading">
        <div>
          <span className="overview-eyebrow">DAILY SETTLEMENT CONTROL</span>
          <h2>Settlement activity</h2>
        </div>

        <span className="overview-sample-note">
          Sample: {formatNumber(total)} instructions
          <span> · </span>
          Projected: 200.000
        </span>
      </div>

      <section className="overview-metrics">

        <Metric
          label="Settlement instructions"
          value={projected(total)}
          detail="Projected daily volume"
        />

        <Metric
          label="Successfully settled"
          value={`${settlementRate.toFixed(1).replace(".", ",")}%`}
          detail={`${projected(settled)} projected instructions`}
          status="metric-positive"
        />

        <Metric
          label="Pending settlement"
          value={projected(pending)}
          detail={`${(pending / total * 100).toFixed(1).replace(".", ",")}% of sample`}
        />

        <Metric
          label="Failed instructions"
          value={projected(failed)}
          detail={`${formatMillions(projectValue(failedValue))} transaction value`}
          status="metric-negative"
        />

        <Metric
          label="Unmatched instructions"
          value={projected(unmatched)}
          detail="Matching exceptions"
        />

        <Metric
          label="Open cases"
          value={projected(openCases)}
          detail="Requiring operational action"
        />

      </section>

      <div className="overview-main-grid">

        <section className="overview-panel overview-market-panel">

          <div className="overview-panel-heading">
            <div>
              <span className="overview-eyebrow">MARKET BREAKDOWN</span>
              <h3>Settlement performance by market</h3>
            </div>
            <span className="overview-unit">PROJECTED DAILY VOLUME</span>
          </div>

          <div className="overview-table-wrapper">
            <table className="overview-table">
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Instructions</th>
                  <th>Settled</th>
                  <th>Failed</th>
                  <th>Settlement rate</th>
                </tr>
              </thead>

              <tbody>
                {marketSummary.map((market) => (
                  <tr key={market.id}>
                    <td>
                      <strong>{market.name}</strong>
                      <span className="overview-market-code">
                        {market.id}
                      </span>
                    </td>

                    <td>{projected(market.total)}</td>
                    <td>{projected(market.settled)}</td>
                    <td className="table-negative">
                      {projected(market.failed)}
                    </td>

                    <td>
                      <div className="rate-cell">
                        <span>
                          {market.rate.toFixed(1).replace(".", ",")}%
                        </span>
                        <div className="rate-track">
                          <div
                            className="rate-fill"
                            style={{ width: `${market.rate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>

        <section className="overview-panel overview-fails-panel">

          <div className="overview-panel-heading">
            <div>
              <span className="overview-eyebrow">EXCEPTION MONITORING</span>
              <h3>Failed settlement instructions</h3>
            </div>

            <span className="overview-alert-count">
              {projected(failed)}
            </span>
          </div>

          <div className="overview-cause-list">
            {causeSummary.map((item) => {
              const percentage = failed
                ? (item.count / failed) * 100
                : 0;

              return (
                <div className="overview-cause-row" key={item.cause}>
                  <div className="overview-cause-label">
                    <span>{item.cause}</span>
                    <strong>{projected(item.count)}</strong>
                  </div>

                  <div className="cause-track">
                    <div
                      className="cause-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overview-panel-footer">
            <span>Failed transaction value</span>
            <strong>{formatFinancialValue(projectValue(failedValue))}</strong>
          </div>

        </section>

      </div>

      <section className="overview-operational-strip">

        <div>
          <span>SETTLEMENT SYSTEM</span>
          <strong>T2S</strong>
        </div>

        <div>
          <span>INSTRUCTION TYPES</span>
          <strong>DvP / FoP</strong>
        </div>

        <div>
          <span>OPEN OPERATIONAL CASES</span>
          <strong>{projected(openCases)}</strong>
        </div>

        <div>
          <span>UNMATCHED INSTRUCTIONS</span>
          <strong>{projected(unmatched)}</strong>
        </div>

        <div>
          <span>HISTORICAL COVERAGE</span>
          <strong>20 BUSINESS DAYS</strong>
        </div>

      </section>

      <p className="overview-disclaimer">
        Estimated daily volumes extrapolated from a deterministic sample
        of 3.000 instructions. Percentages are calculated on the original
        sample. Figures are simulated and do not represent live settlement data.
      </p>

    </div>
  );
}
