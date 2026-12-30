
import { useMemo, useState } from "react";

import {
  settlementInstructions,
  markets,
  calculatePenalty,
  formatNumber,
  formatMillions,
} from "../../../../data/settlementData";

const failedInstructions = settlementInstructions
  .filter((item) => item.settlementStatus === "Failed")
  .map((item) => ({
    ...item,
    estimatedPenalty: calculatePenalty(item),
  }))
  .sort((a, b) => b.estimatedPenalty - a.estimatedPenalty);

export default function Penalties() {
  const [marketFilter, setMarketFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filteredInstructions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return failedInstructions.filter((item) => {
      const matchesMarket =
        marketFilter === "All" || item.marketId === marketFilter;

      const matchesSearch =
        !term ||
        [
          item.id,
          item.participant,
          item.participantId,
          item.instrument,
        ].some((value) =>
          String(value).toLowerCase().includes(term)
        );

      return matchesMarket && matchesSearch;
    });
  }, [marketFilter, search]);

  const totalPenalty = failedInstructions.reduce(
    (sum, item) => sum + item.estimatedPenalty,
    0
  );

  const totalFailedValue = failedInstructions.reduce(
    (sum, item) => sum + item.valueM,
    0
  );

  const marketSummary = markets.map((market) => {
    const records = failedInstructions.filter(
      (item) => item.marketId === market.id
    );

    return {
      ...market,
      count: records.length,
      transactionValue: records.reduce(
        (sum, item) => sum + item.valueM,
        0
      ),
      penalty: records.reduce(
        (sum, item) => sum + item.estimatedPenalty,
        0
      ),
    };
  });

  const averagePenalty = failedInstructions.length
    ? totalPenalty / failedInstructions.length
    : 0;

  return (
    <div className="penalties-module">

      <div className="module-intro">
        <div>
          <span className="overview-eyebrow">SETTLEMENT DISCIPLINE</span>
          <h2>Penalty monitoring</h2>
          <p>
            Estimated penalty exposure arising from failed settlement
            instructions across the historical sample.
          </p>
        </div>

        <span className="module-sample-label">
          20 BUSINESS DAYS · SIMULATED DATA
        </span>
      </div>

      <div className="penalty-summary">

        <div>
          <span>Estimated penalty exposure</span>
          <strong className="text-critical">
            {formatNumber(totalPenalty, 2)} €
          </strong>
        </div>

        <div>
          <span>Failed instructions</span>
          <strong>{formatNumber(failedInstructions.length)}</strong>
        </div>

        <div>
          <span>Failed transaction value</span>
          <strong>{formatMillions(totalFailedValue)}</strong>
        </div>

        <div>
          <span>Average penalty per fail</span>
          <strong>{formatNumber(averagePenalty, 2)} €</strong>
        </div>

      </div>

      <section className="overview-panel penalty-market-panel">

        <div className="overview-panel-heading">
          <div>
            <span className="overview-eyebrow">MARKET EXPOSURE</span>
            <h3>Estimated penalties by market</h3>
          </div>

          <span className="overview-unit">
            HISTORICAL SAMPLE
          </span>
        </div>

        <div className="overview-table-wrapper">
          <table className="overview-table penalty-market-table">
            <thead>
              <tr>
                <th>Market</th>
                <th>Rate (bp)</th>
                <th>Failed instructions</th>
                <th>Transaction value</th>
                <th>Estimated penalties</th>
                <th>Share of total</th>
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

                  <td>{formatNumber(market.penaltyRateBp, 2)}</td>
                  <td>{formatNumber(market.count)}</td>
                  <td>{formatMillions(market.transactionValue)}</td>
                  <td className="table-negative">
                    {formatNumber(market.penalty, 2)} €
                  </td>
                  <td>
                    {totalPenalty
                      ? `${formatNumber(
                          (market.penalty / totalPenalty) * 100,
                          1
                        )}%`
                      : "0,0%"}
                  </td>
                </tr>
              ))}

              <tr className="penalty-total-row">
                <td>Total</td>
                <td>—</td>
                <td>{formatNumber(failedInstructions.length)}</td>
                <td>{formatMillions(totalFailedValue)}</td>
                <td className="table-negative">
                  {formatNumber(totalPenalty, 2)} €
                </td>
                <td>100,0%</td>
              </tr>
            </tbody>
          </table>
        </div>

      </section>

      <section className="overview-panel penalty-register">

        <div className="overview-panel-heading">
          <div>
            <span className="overview-eyebrow">INSTRUCTION LEVEL</span>
            <h3>Estimated penalty register</h3>
          </div>
        </div>

        <div className="penalty-toolbar">

          <label className="fail-search">
            <span>SEARCH</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Instruction, participant, instrument..."
            />
          </label>

          <label className="fail-filter">
            <span>MARKET</span>
            <select
              value={marketFilter}
              onChange={(event) => setMarketFilter(event.target.value)}
            >
              <option value="All">All markets</option>
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name}
                </option>
              ))}
            </select>
          </label>

          <span className="fail-result-count">
            {formatNumber(filteredInstructions.length)} records
          </span>

        </div>

        <div className="operational-table-scroll">
          <table className="operational-table">
            <thead>
              <tr>
                <th>Instruction ID</th>
                <th>Participant</th>
                <th>Market</th>
                <th>Instrument</th>
                <th>Age</th>
                <th>Transaction value</th>
                <th>Rate (bp)</th>
                <th>Estimated penalty</th>
              </tr>
            </thead>

            <tbody>
              {filteredInstructions.map((item) => (
                <tr key={item.id}>
                  <td className="table-id">{item.id}</td>
                  <td>{item.participant}</td>
                  <td>{item.marketId}</td>
                  <td>{item.instrument}</td>
                  <td>{item.ageDays}d</td>
                  <td>{formatMillions(item.valueM)}</td>
                  <td>{formatNumber(item.penaltyRateBp, 2)}</td>
                  <td className="table-negative">
                    {formatNumber(item.estimatedPenalty, 2)} €
                  </td>
                </tr>
              ))}

              {filteredInstructions.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-table">
                    No records match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      <p className="overview-disclaimer">
        Penalties are estimated using the simulated market rates in the
        dataset and the transaction value of failed instructions.
        This is an illustrative exposure model, not an official CSDR
        penalty calculation or a representation of actual amounts due.
      </p>

    </div>
  );
}
