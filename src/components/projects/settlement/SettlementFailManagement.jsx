
import { useMemo, useState } from "react";
import {
  settlementConfig,
  settlementInstructions,
  markets as marketConfig,
  failCauses,
  projectionFactor,
  calculatePenalty,
  projectCount,
  projectValue,
  formatNumber,
  formatMillions,
} from "../../../data/settlementData";

const latestDay = settlementConfig.historicalDays - 1;

const formatEuro = (value) =>
  `€ ${formatNumber(Math.round(value))}`;

function SettlementFailManagement() {
  const [selectedMarket, setSelectedMarket] = useState("All markets");
  const [selectedCause, setSelectedCause] = useState("All causes");
  const [selectedAge, setSelectedAge] = useState("All ages");

  const latestInstructions = useMemo(
    () => settlementInstructions.filter((item) => item.day === latestDay),
    []
  );

  const openFails = useMemo(
    () => latestInstructions.filter((item) => item.isFail && item.isOpen),
    [latestInstructions]
  );

  const filteredFails = useMemo(() => {
    return openFails.filter((item) => {
      const marketMatch =
        selectedMarket === "All markets" || item.market === selectedMarket;

      const causeMatch =
        selectedCause === "All causes" || item.cause === selectedCause;

      let ageMatch = true;

      if (selectedAge === "0–2 days") {
        ageMatch = item.ageDays <= 2;
      } else if (selectedAge === "3–5 days") {
        ageMatch = item.ageDays >= 3 && item.ageDays <= 5;
      } else if (selectedAge === "6+ days") {
        ageMatch = item.ageDays >= 6;
      }

      return marketMatch && causeMatch && ageMatch;
    });
  }, [openFails, selectedMarket, selectedCause, selectedAge]);

  const metrics = useMemo(() => {
    const totalValue = openFails.reduce((sum, item) => sum + item.valueM, 0);
    const totalPenalty = openFails.reduce(
      (sum, item) => sum + calculatePenalty(item),
      0
    );

    const oldestAge = openFails.reduce(
      (max, item) => Math.max(max, item.ageDays),
      0
    );

    return {
      count: projectCount(openFails.length),
      value: projectValue(totalValue),
      penalty: totalPenalty * projectionFactor,
      oldestAge,
    };
  }, [openFails]);

  const causes = useMemo(() => {
    return failCauses
      .map((cause) => ({
        label: cause,
        count: openFails.filter((item) => item.cause === cause).length,
      }))
      .sort((a, b) => b.count - a.count);
  }, [openFails]);

  const ageing = useMemo(() => {
    const buckets = [
      { label: "0–2 days", min: 0, max: 2 },
      { label: "3–5 days", min: 3, max: 5 },
      { label: "6+ days", min: 6, max: Infinity },
    ];

    return buckets.map((bucket) => ({
      ...bucket,
      count: openFails.filter(
        (item) => item.ageDays >= bucket.min && item.ageDays <= bucket.max
      ).length,
    }));
  }, [openFails]);

  const marketBreakdown = useMemo(() => {
  return marketConfig
      .map((market) => {
        const records = openFails.filter(
          (item) => item.market === market.name
        );

        return {
          name: market.name,
          count: records.length,
          value: records.reduce((sum, item) => sum + item.valueM, 0),
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [openFails]);

  const maxCause = Math.max(...causes.map((item) => item.count), 1);
  const maxAge = Math.max(...ageing.map((item) => item.count), 1);
  const maxMarket = Math.max(
  ...marketBreakdown.map((item) => item.count),
  1
);

  const queue = [...filteredFails]
    .sort((a, b) => {
      if (b.ageDays !== a.ageDays) return b.ageDays - a.ageDays;
      return b.valueM - a.valueM;
    })
    .slice(0, 6);

  return (
    <div className="settlement-fail-management">

      <div className="settlement-fail-title">
        <div>
          <span className="settlement-section-eyebrow">
            OPERATIONAL WORKSPACE
          </span>
          <h3>Fail Management</h3>
          <p>
            Monitor unsettled instructions, identify bottlenecks and
            prioritise outstanding cases.
          </p>
        </div>

        <span className="settlement-data-tag">
          LATEST SAMPLE DAY · D-0
        </span>
      </div>

      <div className="settlement-fail-kpis">
        <div className="settlement-fail-kpi">
          <span>PROJECTED OPEN FAILS</span>
          <strong>{formatNumber(metrics.count)}</strong>
          <small>Estimated daily volume</small>
        </div>

        <div className="settlement-fail-kpi">
          <span>OPEN FAIL EXPOSURE</span>
          <strong>{formatMillions(metrics.value)}</strong>
          <small>Projected unsettled value</small>
        </div>

        <div className="settlement-fail-kpi">
          <span>ESTIMATED PENALTIES</span>
          <strong>{formatEuro(metrics.penalty)}</strong>
          <small>Projected from sample rates</small>
        </div>

        <div className="settlement-fail-kpi">
          <span>OLDEST OPEN FAIL</span>
          <strong>{metrics.oldestAge} days</strong>
          <small>Maximum ageing in sample</small>
        </div>
      </div>

      <div className="settlement-fail-analytics">

        <section className="settlement-fail-panel">
          <div className="settlement-panel-heading">
            <h4>Open fails by cause</h4>
            <span>PROJECTED COUNT</span>
          </div>

          <div className="settlement-horizontal-bars">
            {causes.map((item) => (
              <div className="settlement-horizontal-row" key={item.label}>
                <span>{item.label}</span>
                <div className="settlement-bar-track">
                  <div
                    className="settlement-bar-fill"
                    style={{
                      width: `${(item.count / maxCause) * 100}%`,
                    }}
                  />
                </div>
                <strong>{formatNumber(projectCount(item.count))}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="settlement-fail-panel">
          <div className="settlement-panel-heading">
            <h4>Fail ageing</h4>
            <span>PROJECTED COUNT</span>
          </div>

          <div className="settlement-ageing-bars">
            {ageing.map((item) => (
              <div className="settlement-ageing-item" key={item.label}>
                <div className="settlement-ageing-value">
                  {formatNumber(projectCount(item.count))}
                </div>
                <div className="settlement-ageing-track">
                  <div
                    className="settlement-ageing-fill"
                    style={{
                      height: `${(item.count / maxAge) * 100}%`,
                    }}
                  />
                </div>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="settlement-fail-panel settlement-market-panel">
          <div className="settlement-panel-heading">
            <h4>Open fails by market</h4>
            <span>PROJECTED COUNT</span>
          </div>

          <div className="settlement-market-bars">
            {marketBreakdown.map((item) => (
              <div className="settlement-horizontal-row" key={item.name}>
                <span>{item.name}</span>
                <div className="settlement-bar-track">
                  <div
                    className="settlement-bar-fill settlement-market-fill"
                    style={{
                      width: `${(item.count / maxMarket) * 100}%`,
                    }}
                  />
                </div>
                <strong>{formatNumber(projectCount(item.count))}</strong>
              </div>
            ))}
          </div>
        </section>

      </div>

      <section className="settlement-fail-queue">
        <div className="settlement-queue-heading">
          <div>
            <h4>Open fail queue</h4>
            <span>
              {filteredFails.length} sample records matching current filters
            </span>
          </div>

          <div className="settlement-queue-filters">
            <select
              value={selectedMarket}
              onChange={(event) => setSelectedMarket(event.target.value)}
            >
              <option>All markets</option>
              {marketConfig.map((market) => (
                <option key={market.name}>{market.name}</option>
              ))}
            </select>

            <select
              value={selectedCause}
              onChange={(event) => setSelectedCause(event.target.value)}
            >
              <option>All causes</option>
              {failCauses.map((cause) => (
                <option key={cause}>{cause}</option>
              ))}
            </select>

            <select
              value={selectedAge}
              onChange={(event) => setSelectedAge(event.target.value)}
            >
              <option>All ages</option>
              <option>0–2 days</option>
              <option>3–5 days</option>
              <option>6+ days</option>
            </select>
          </div>
        </div>

        <div className="settlement-queue-table-wrap">
          <table className="settlement-queue-table">
            <thead>
              <tr>
                <th>Instruction</th>
                <th>Participant</th>
                <th>Market</th>
                <th>Instrument</th>
                <th>Fail cause</th>
                <th>Age</th>
                <th>Value</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {queue.map((item) => (
                <tr key={item.id}>
                  <td className="settlement-instruction-id">{item.id}</td>
                  <td>{item.participant}</td>
                  <td>{item.market}</td>
                  <td>{item.instrument}</td>
                  <td>{item.cause}</td>
                  <td>
                    <span
                      className={
                        item.ageDays >= 6
                          ? "settlement-age-critical"
                          : "settlement-age-normal"
                      }
                    >
                      {item.ageDays}d
                    </span>
                  </td>
                  <td>{formatMillions(item.valueM)} M€</td>
                  <td>
                    <span className="settlement-status-open">
                      {item.initialStatus}
                    </span>
                  </td>
                </tr>
              ))}

              {queue.length === 0 && (
                <tr>
                  <td colSpan="8" className="settlement-empty-queue">
                    No open fails match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="settlement-queue-footnote">
          Queue values refer to individual simulated sample instructions.
          Aggregate indicators are projected to 200.000 daily instructions.
        </div>
      </section>

    </div>
  );
}

export default SettlementFailManagement;
