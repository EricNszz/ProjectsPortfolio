
import { useMemo, useState } from "react";

import {
  settlementInstructions,
  workflowActions,
  workflowStatuses,
  formatNumber,
  formatMillions,
} from "../../../../data/settlementData";

const initialCases = settlementInstructions
  .filter((item) => item.isOpen)
  .sort((a, b) => {
    const priorityOrder = { Critical: 0, High: 1, Normal: 2 };

    return (
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      b.ageDays - a.ageDays
    );
  });

const actionStatus = {
  "Take ownership": "In progress",
  "Send for validation": "Pending validation",
  "Validate and close": "Closed",
  "Send reminder": null,
  "Propose partial settlement": "In progress",
  "Escalate to Settlement Manager": "In progress",
};

export default function RequestsWorkflow() {
  const [cases, setCases] = useState(() =>
    Object.fromEntries(
      initialCases.map((item) => [item.id, item.workflowStatus])
    )
  );

  const [selectedId, setSelectedId] = useState(
    initialCases[0]?.id ?? null
  );

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [lastAction, setLastAction] = useState("");

  const caseList = useMemo(() => {
    const term = search.trim().toLowerCase();

    return initialCases.filter((item) => {
      const currentStatus = cases[item.id] ?? item.workflowStatus;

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
        statusFilter === "All" || currentStatus === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || item.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [cases, search, statusFilter, priorityFilter]);

  const selected =
    caseList.find((item) => item.id === selectedId) ??
    caseList[0] ??
    null;

  const openCount = initialCases.filter(
    (item) => (cases[item.id] ?? item.workflowStatus) !== "Closed"
  ).length;

  const closedCount = initialCases.length - openCount;

  const applyAction = (action) => {
    if (!selected) return;

    const nextStatus = actionStatus[action];

    if (nextStatus) {
      setCases((current) => ({
        ...current,
        [selected.id]: nextStatus,
      }));
    }

    setLastAction(
      `${action} — ${selected.id}`
    );
  };

  const selectedStatus = selected
    ? cases[selected.id] ?? selected.workflowStatus
    : null;

  const selectedActions = workflowActions.filter((action) => {
    if (selectedStatus === "Closed") return false;

    if (action === "Validate and close") {
      return selectedStatus === "Pending validation";
    }

    if (action === "Send for validation") {
      return selectedStatus !== "Pending validation";
    }

    return true;
  });

  return (
    <div className="workflow-module">

      <div className="module-intro">
        <div>
          <span className="overview-eyebrow">OPERATIONAL CASE MANAGEMENT</span>
          <h2>Requests and workflow</h2>
          <p>
            Assign, progress and close operational cases through
            a simulated settlement control workflow.
          </p>
        </div>

        <span className="module-sample-label">
          SESSION-BASED SIMULATION
        </span>
      </div>

      <div className="workflow-summary">

        <div>
          <span>Total cases</span>
          <strong>{formatNumber(initialCases.length)}</strong>
        </div>

        <div>
          <span>Open cases</span>
          <strong>{formatNumber(openCount)}</strong>
        </div>

        <div>
          <span>Closed in this session</span>
          <strong className="metric-positive">
            {formatNumber(closedCount)}
          </strong>
        </div>

        <div>
          <span>Pending validation</span>
          <strong>
            {formatNumber(
              initialCases.filter(
                (item) =>
                  (cases[item.id] ?? item.workflowStatus) ===
                  "Pending validation"
              ).length
            )}
          </strong>
        </div>

      </div>

      <div className="fail-toolbar">

        <label className="fail-search">
          <span>SEARCH CASES</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Reference, participant, instrument..."
          />
        </label>

        <label className="fail-filter">
          <span>WORKFLOW STATUS</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            {workflowStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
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

        <div className="fail-result-count">
          {formatNumber(caseList.length)} records
        </div>

      </div>

      <div className="workflow-layout">

        <section className="fail-table-panel">

          <div className="table-panel-heading">
            <strong>OPERATIONAL CASE REGISTER</strong>
            <span>SELECT A CASE TO MANAGE</span>
          </div>

          <div className="operational-table-scroll">
            <table className="operational-table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Reference</th>
                  <th>Participant</th>
                  <th>Market</th>
                  <th>Reason</th>
                  <th>Age</th>
                  <th>Workflow status</th>
                  <th>Value</th>
                </tr>
              </thead>

              <tbody>
                {caseList.map((item) => {
                  const status = cases[item.id] ?? item.workflowStatus;

                  return (
                    <tr
                      key={item.id}
                      className={selected?.id === item.id ? "selected" : ""}
                      onClick={() => {
                        setSelectedId(item.id);
                        setLastAction("");
                      }}
                    >
                      <td>
                        <span className={`priority-label priority-${item.priority.toLowerCase()}`}>
                          {item.priority}
                        </span>
                      </td>

                      <td className="table-id">{item.id}</td>
                      <td>{item.participant}</td>
                      <td>{item.marketId}</td>
                      <td>{item.failCause ?? "Pending settlement"}</td>
                      <td>{item.ageDays}d</td>
                      <td>
                        <span className={`workflow-status workflow-${status.toLowerCase().replaceAll(" ", "-")}`}>
                          {status}
                        </span>
                      </td>
                      <td>{formatMillions(item.valueM)}</td>
                    </tr>
                  );
                })}

                {caseList.length === 0 && (
                  <tr>
                    <td colSpan="8" className="empty-table">
                      No cases match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-panel-footer">
            Workflow changes are temporary and reset when the page is reloaded.
          </div>

        </section>

        <aside className="fail-detail-panel">

          <div className="table-panel-heading">
            <strong>CASE WORKSPACE</strong>
            <span>ACTION PANEL</span>
          </div>

          {selected ? (
            <div className="fail-detail-content">

              <div className="detail-reference">
                <span>CASE REFERENCE</span>
                <strong>{selected.id}</strong>
              </div>

              <div className="detail-status-line">
                <span className={`priority-label priority-${selected.priority.toLowerCase()}`}>
                  {selected.priority}
                </span>

                <span className={`workflow-status workflow-${selectedStatus.toLowerCase().replaceAll(" ", "-")}`}>
                  {selectedStatus}
                </span>
              </div>

              <dl className="detail-grid">
                <div>
                  <dt>Participant</dt>
                  <dd>{selected.participant}</dd>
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
                  <dt>Exception reason</dt>
                  <dd>{selected.failCause ?? "Pending settlement"}</dd>
                </div>

                <div>
                  <dt>Age</dt>
                  <dd>{selected.ageDays} days</dd>
                </div>

                <div>
                  <dt>Transaction value</dt>
                  <dd>{formatMillions(selected.valueM)}</dd>
                </div>

                <div>
                  <dt>Matching status</dt>
                  <dd>{selected.matchingStatus}</dd>
                </div>
              </dl>

              <div className="workflow-actions">

                <span>AVAILABLE ACTIONS</span>

                {selectedStatus === "Closed" ? (
                  <p className="workflow-closed-note">
                    This case has been closed in the current session.
                  </p>
                ) : (
                  selectedActions.map((action) => (
                    <button
                      key={action}
                      onClick={() => applyAction(action)}
                      className={
                        action === "Validate and close"
                          ? "workflow-action-primary"
                          : ""
                      }
                    >
                      {action}
                    </button>
                  ))
                )}

              </div>

              {lastAction && (
                <div className="workflow-action-feedback">
                  <strong>SESSION UPDATE</strong>
                  <span>{lastAction}</span>
                </div>
              )}

            </div>
          ) : (
            <div className="empty-detail">
              Select a case from the register.
            </div>
          )}

        </aside>

      </div>

      <p className="overview-disclaimer">
        Workflow actions are simulated locally. No messages are sent
        to participants and no external settlement instructions are modified.
      </p>

    </div>
  );
}
