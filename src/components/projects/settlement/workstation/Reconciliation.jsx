
import { useMemo, useState } from "react";

import {
  settlementInstructions,
  formatNumber,
  formatMillions,
} from "../../../../data/settlementData";

const latestDay = Math.max(
  ...settlementInstructions.map((item) => item.day)
);

const unmatchedInstructions = settlementInstructions
  .filter(
    (item) =>
      item.day === latestDay &&
      item.matchingStatus === "Unmatched"
  )
  .sort((a, b) => b.valueM - a.valueM);

export default function Reconciliation() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(
    unmatchedInstructions[0]?.id ?? null
  );

  const filteredInstructions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return unmatchedInstructions.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.id,
          item.participant,
          item.participantId,
          item.instrument,
          item.market,
        ].some((value) =>
          String(value).toLowerCase().includes(term)
        );

      const matchesStatus =
        statusFilter === "All" ||
        item.settlementStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const selected =
    filteredInstructions.find((item) => item.id === selectedId) ??
    filteredInstructions[0] ??
    null;

  const pendingCount = unmatchedInstructions.filter(
    (item) => item.settlementStatus === "Pending"
  ).length;

  const failedCount = unmatchedInstructions.filter(
    (item) => item.settlementStatus === "Failed"
  ).length;

  const totalValue = unmatchedInstructions.reduce(
    (sum, item) => sum + item.valueM,
    0
  );

  return (
    <div className="reconciliation-module">

      <div className="module-intro">
        <div>
          <span className="overview-eyebrow">INSTRUCTION MATCHING</span>
          <h2>Reconciliation queue</h2>
          <p>
            Monitor unmatched instructions and review discrepancies
            requiring participant intervention.
          </p>
        </div>

        <span className="module-sample-label">
          LATEST BUSINESS DAY · SAMPLE RECORDS
        </span>
      </div>

      <div className="reconciliation-summary">

        <div>
          <span>Unmatched instructions</span>
          <strong>{formatNumber(unmatchedInstructions.length)}</strong>
        </div>

        <div>
          <span>Pending settlement</span>
          <strong>{formatNumber(pendingCount)}</strong>
        </div>

        <div>
          <span>Failed settlement</span>
          <strong className="text-critical">
            {formatNumber(failedCount)}
          </strong>
        </div>

        <div>
          <span>Transaction value</span>
          <strong>{formatMillions(totalValue)}</strong>
        </div>

      </div>

      <div className="fail-toolbar">

        <label className="fail-search">
          <span>SEARCH INSTRUCTIONS</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Instruction, participant, instrument..."
          />
        </label>

        <label className="fail-filter">
          <span>SETTLEMENT STATUS</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Settled">Settled</option>
          </select>
        </label>

        <div className="fail-result-count">
          {formatNumber(filteredInstructions.length)} /{" "}
          {formatNumber(unmatchedInstructions.length)} records
        </div>

      </div>

      <div className="reconciliation-layout">

        <section className="fail-table-panel">

          <div className="table-panel-heading">
            <strong>UNMATCHED INSTRUCTIONS</strong>
            <span>SELECT A RECORD TO REVIEW</span>
          </div>

          <div className="operational-table-scroll">
            <table className="operational-table">
              <thead>
                <tr>
                  <th>Instruction ID</th>
                  <th>Participant</th>
                  <th>Market</th>
                  <th>Instrument</th>
                  <th>Type</th>
                  <th>Settlement status</th>
                  <th>Value</th>
                </tr>
              </thead>

              <tbody>
                {filteredInstructions.map((item) => (
                  <tr
                    key={item.id}
                    className={selected?.id === item.id ? "selected" : ""}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <td className="table-id">{item.id}</td>
                    <td>{item.participant}</td>
                    <td>{item.marketId}</td>
                    <td>{item.instrument}</td>
                    <td>{item.settlementType}</td>
                    <td>
                      <span className={`settlement-status status-${item.settlementStatus.toLowerCase()}`}>
                        {item.settlementStatus}
                      </span>
                    </td>
                    <td>{formatMillions(item.valueM)}</td>
                  </tr>
                ))}

                {filteredInstructions.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty-table">
                      No instructions match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-panel-footer">
            Matching exceptions for the latest simulated business day.
          </div>

        </section>

        <aside className="fail-detail-panel">

          <div className="table-panel-heading">
            <strong>MATCHING DETAILS</strong>
            <span>INSTRUCTION REVIEW</span>
          </div>

          {selected ? (
            <div className="fail-detail-content">

              <div className="detail-reference">
                <span>INSTRUCTION REFERENCE</span>
                <strong>{selected.id}</strong>
              </div>

              <div className="detail-status-line">
                <span className="priority-label priority-high">
                  Unmatched
                </span>
                <span className={`settlement-status status-${selected.settlementStatus.toLowerCase()}`}>
                  {selected.settlementStatus}
                </span>
              </div>

              <dl className="detail-grid">
                <div>
                  <dt>Participant</dt>
                  <dd>{selected.participant}</dd>
                </div>

                <div>
                  <dt>Participant ID</dt>
                  <dd>{selected.participantId}</dd>
                </div>

                <div>
                  <dt>Market</dt>
                  <dd>{selected.market}</dd>
                </div>

                <div>
                  <dt>Instrument</dt>
                  <dd>{selected.instrument}</dd>
                </div>

                <div>
                  <dt>Settlement type</dt>
                  <dd>{selected.settlementType}</dd>
                </div>

                <div>
                  <dt>Matching status</dt>
                  <dd>{selected.matchingStatus}</dd>
                </div>

                <div>
                  <dt>Settlement status</dt>
                  <dd>{selected.settlementStatus}</dd>
                </div>

                <div>
                  <dt>Workflow status</dt>
                  <dd>{selected.workflowStatus}</dd>
                </div>

                <div>
                  <dt>Transaction value</dt>
                  <dd>{formatMillions(selected.valueM)}</dd>
                </div>

                <div>
                  <dt>Instruction age</dt>
                  <dd>{selected.ageDays} days</dd>
                </div>
              </dl>

              <div className="detail-recommendation">
                <span>RECONCILIATION ACTION</span>
                <p>
                  Review the instruction details with the counterparty
                  and resolve the matching discrepancy before the
                  next settlement processing cycle.
                </p>
              </div>

            </div>
          ) : (
            <div className="empty-detail">
              Select an instruction from the queue.
            </div>
          )}

        </aside>

      </div>

      <p className="overview-disclaimer">
        Matching exceptions are generated from simulated instruction
        records. The screen does not connect to T2S or external participants.
      </p>

    </div>
  );
}
