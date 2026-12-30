
import { useMemo, useState } from "react";

import {
  settlementInstructions,
  suggestedActions,
  calculatePenalty,
  formatNumber,
  formatMillions,
} from "../../../../data/settlementData";

const latestDay = Math.max(
  ...settlementInstructions.map((item) => item.day)
);

const failedInstructions = settlementInstructions
  .filter(
    (item) =>
      item.day === latestDay &&
      item.settlementStatus === "Failed"
  )
  .sort((a, b) => {
    const priorityOrder = { Critical: 0, High: 1, Normal: 2 };
    return (
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      b.ageDays - a.ageDays
    );
  });

export default function FailManagement() {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [causeFilter, setCauseFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(
    failedInstructions[0]?.id ?? null
  );

  const causes = [
    ...new Set(failedInstructions.map((item) => item.failCause)),
  ].sort();

  const filteredInstructions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return failedInstructions.filter((item) => {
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

      const matchesPriority =
        priorityFilter === "All" ||
        item.priority === priorityFilter;

      const matchesCause =
        causeFilter === "All" ||
        item.failCause === causeFilter;

      return matchesSearch && matchesPriority && matchesCause;
    });
  }, [search, priorityFilter, causeFilter]);

  const selectedInstruction =
    filteredInstructions.find((item) => item.id === selectedId) ??
    filteredInstructions[0] ??
    null;

  const criticalCount = failedInstructions.filter(
    (item) => item.priority === "Critical"
  ).length;

  const highCount = failedInstructions.filter(
    (item) => item.priority === "High"
  ).length;

  const totalValue = failedInstructions.reduce(
    (sum, item) => sum + item.valueM,
    0
  );

  return (
    <div className="fail-management">

      <div className="module-intro">
        <div>
          <span className="overview-eyebrow">EXCEPTION MANAGEMENT</span>
          <h2>Failed settlement instructions</h2>
          <p>
            Review failed instructions, identify settlement blockers
            and determine the next operational action.
          </p>
        </div>

        <span className="module-sample-label">
          LATEST BUSINESS DAY · SAMPLE RECORDS
        </span>
      </div>

      <div className="fail-summary">

        <div>
          <span>Total failed</span>
          <strong>{formatNumber(failedInstructions.length)}</strong>
        </div>

        <div>
          <span>Critical priority</span>
          <strong className="text-critical">
            {formatNumber(criticalCount)}
          </strong>
        </div>

        <div>
          <span>High priority</span>
          <strong className="text-warning">
            {formatNumber(highCount)}
          </strong>
        </div>

        <div>
          <span>Failed transaction value</span>
          <strong>{formatMillions(totalValue)}</strong>
        </div>

      </div>

      <div className="fail-toolbar">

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
          <span>PRIORITY</span>
          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="All">All priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
          </select>
        </label>

        <label className="fail-filter">
          <span>FAIL REASON</span>
          <select
            value={causeFilter}
            onChange={(event) => setCauseFilter(event.target.value)}
          >
            <option value="All">All reasons</option>
            {causes.map((cause) => (
              <option key={cause} value={cause}>
                {cause}
              </option>
            ))}
          </select>
        </label>

        <div className="fail-result-count">
          {filteredInstructions.length} / {failedInstructions.length} records
        </div>

      </div>

      <div className="fail-layout">

        <section className="fail-table-panel">

          <div className="table-panel-heading">
            <strong>FAIL QUEUE</strong>
            <span>SELECT AN INSTRUCTION TO REVIEW</span>
          </div>

          <div className="operational-table-scroll">
            <table className="operational-table fail-table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Instruction ID</th>
                  <th>Participant</th>
                  <th>Market</th>
                  <th>Instrument</th>
                  <th>Fail reason</th>
                  <th>Age</th>
                  <th>Value</th>
                </tr>
              </thead>

              <tbody>
                {filteredInstructions.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      selectedInstruction?.id === item.id
                        ? "selected"
                        : ""
                    }
                    onClick={() => setSelectedId(item.id)}
                  >
                    <td>
                      <span className={`priority-label priority-${item.priority.toLowerCase()}`}>
                        {item.priority}
                      </span>
                    </td>

                    <td className="table-id">{item.id}</td>
                    <td>{item.participant}</td>
                    <td>{item.marketId}</td>
                    <td>{item.instrument}</td>
                    <td>{item.failCause}</td>
                    <td>{item.ageDays}d</td>
                    <td>{formatMillions(item.valueM)}</td>
                  </tr>
                ))}

                {filteredInstructions.length === 0 && (
                  <tr>
                    <td colSpan="8" className="empty-table">
                      No instructions match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-panel-footer">
            Showing sampled failed instructions for the latest business day.
          </div>

        </section>

        <aside className="fail-detail-panel">

          <div className="table-panel-heading">
            <strong>INSTRUCTION DETAILS</strong>
            <span>OPERATIONAL REVIEW</span>
          </div>

          {selectedInstruction ? (
            <div className="fail-detail-content">

              <div className="detail-reference">
                <span>INSTRUCTION REFERENCE</span>
                <strong>{selectedInstruction.id}</strong>
              </div>

              <div className="detail-status-line">
                <span className={`priority-label priority-${selectedInstruction.priority.toLowerCase()}`}>
                  {selectedInstruction.priority} priority
                </span>
                <span className="detail-fail-status">Failed</span>
              </div>

              <dl className="detail-grid">
                <div>
                  <dt>Participant</dt>
                  <dd>{selectedInstruction.participant}</dd>
                </div>

                <div>
                  <dt>Participant ID</dt>
                  <dd>{selectedInstruction.participantId}</dd>
                </div>

                <div>
                  <dt>Market</dt>
                  <dd>{selectedInstruction.market}</dd>
                </div>

                <div>
                  <dt>Instrument</dt>
                  <dd>{selectedInstruction.instrument}</dd>
                </div>

                <div>
                  <dt>Settlement type</dt>
                  <dd>{selectedInstruction.settlementType}</dd>
                </div>

                <div>
                  <dt>Matching status</dt>
                  <dd>{selectedInstruction.matchingStatus}</dd>
                </div>

                <div>
                  <dt>Workflow status</dt>
                  <dd>{selectedInstruction.workflowStatus}</dd>
                </div>

                <div>
                  <dt>Ageing</dt>
                  <dd>{selectedInstruction.ageDays} days</dd>
                </div>

                <div>
                  <dt>Transaction value</dt>
                  <dd>{formatMillions(selectedInstruction.valueM)}</dd>
                </div>

                <div>
                  <dt>Estimated penalty</dt>
                  <dd>{formatNumber(calculatePenalty(selectedInstruction), 2)} €</dd>
                </div>
              </dl>

              <div className="detail-cause">
                <span>FAIL REASON</span>
                <strong>{selectedInstruction.failCause}</strong>
              </div>

              <div className="detail-recommendation">
                <span>SUGGESTED OPERATIONAL ACTION</span>
                <p>{suggestedActions[selectedInstruction.failCause]}</p>
              </div>

            </div>
          ) : (
            <div className="empty-detail">
              Select an instruction from the queue.
            </div>
          )}

        </aside>

      </div>

    </div>
  );
}
