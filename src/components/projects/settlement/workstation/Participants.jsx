
import { useMemo, useState } from "react";

import {
  settlementInstructions,
  participants,
  formatNumber,
  formatMillions,
} from "../../../../data/settlementData";

export default function Participants() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const participantSummary = useMemo(() => {
    return participants.map((participant) => {
      const records = settlementInstructions.filter(
        (item) => item.participantId === participant.id
      );

      const settled = records.filter(
        (item) => item.settlementStatus === "Settled"
      ).length;

      const failed = records.filter(
        (item) => item.settlementStatus === "Failed"
      ).length;

      const pending = records.filter(
        (item) => item.settlementStatus === "Pending"
      ).length;

      const unmatched = records.filter(
        (item) => item.matchingStatus === "Unmatched"
      ).length;

      const openCases = records.filter(
        (item) => item.isOpen
      ).length;

      const totalValue = records.reduce(
        (sum, item) => sum + item.valueM,
        0
      );

      const failedValue = records
        .filter((item) => item.settlementStatus === "Failed")
        .reduce((sum, item) => sum + item.valueM, 0);

      const settlementRate = records.length
        ? (settled / records.length) * 100
        : 0;

      return {
        ...participant,
        total: records.length,
        settled,
        failed,
        pending,
        unmatched,
        openCases,
        totalValue,
        failedValue,
        settlementRate,
      };
    });
  }, []);

  const filteredParticipants = participantSummary
    .filter((participant) =>
      `${participant.name} ${participant.id}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort((a, b) => b.failed - a.failed);

  const selectedParticipant =
    participantSummary.find((item) => item.id === selectedId) ?? null;

  const totalInstructions = participantSummary.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalFailed = participantSummary.reduce(
    (sum, item) => sum + item.failed,
    0
  );

  const totalUnmatched = participantSummary.reduce(
    (sum, item) => sum + item.unmatched,
    0
  );

  const totalExposure = participantSummary.reduce(
    (sum, item) => sum + item.totalValue,
    0
  );

  return (
    <div className="participants-module">

      <div className="module-intro">
        <div>
          <span className="overview-eyebrow">PARTICIPANT MONITORING</span>
          <h2>Participant activity and exposure</h2>
          <p>
            Settlement performance, outstanding exceptions and
            transaction exposure across the participant population.
          </p>
        </div>

        <span className="module-sample-label">
          20 BUSINESS DAYS · SAMPLE DATA
        </span>
      </div>

      <div className="participant-summary">

        <div>
          <span>Participants</span>
          <strong>{formatNumber(participants.length)}</strong>
        </div>

        <div>
          <span>Instructions processed</span>
          <strong>{formatNumber(totalInstructions)}</strong>
        </div>

        <div>
          <span>Failed instructions</span>
          <strong className="text-critical">
            {formatNumber(totalFailed)}
          </strong>
        </div>

        <div>
          <span>Unmatched instructions</span>
          <strong>{formatNumber(totalUnmatched)}</strong>
        </div>

        <div>
          <span>Transaction value</span>
          <strong>{formatMillions(totalExposure)}</strong>
        </div>

      </div>

      <div className="participant-toolbar">
        <label className="fail-search">
          <span>SEARCH PARTICIPANTS</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Participant name or ID..."
          />
        </label>

        <span className="fail-result-count">
          {filteredParticipants.length} participants
        </span>
      </div>

      <section className="overview-panel participant-table-panel">

        <div className="table-panel-heading">
          <strong>PARTICIPANT REGISTER</strong>
          <span>SELECT A PARTICIPANT TO VIEW EXPOSURE</span>
        </div>

        <div className="operational-table-scroll">
          <table className="operational-table participant-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Instructions</th>
                <th>Settled</th>
                <th>Pending</th>
                <th>Failed</th>
                <th>Unmatched</th>
                <th>Settlement rate</th>
                <th>Failed value</th>
              </tr>
            </thead>

            <tbody>
              {filteredParticipants.map((participant) => (
                <tr
                  key={participant.id}
                  className={
                    selectedId === participant.id ? "selected" : ""
                  }
                  onClick={() => setSelectedId(participant.id)}
                >
                  <td>
                    <strong>{participant.name}</strong>
                    <span className="overview-market-code">
                      {participant.id}
                    </span>
                  </td>

                  <td>{formatNumber(participant.total)}</td>
                  <td>{formatNumber(participant.settled)}</td>
                  <td>{formatNumber(participant.pending)}</td>
                  <td className="table-negative">
                    {formatNumber(participant.failed)}
                  </td>
                  <td>{formatNumber(participant.unmatched)}</td>

                  <td>
                    <div className="rate-cell">
                      <span>
                        {participant.settlementRate
                          .toFixed(1)
                          .replace(".", ",")}%
                      </span>
                      <div className="rate-track">
                        <div
                          className="rate-fill"
                          style={{
                            width: `${participant.settlementRate}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  <td>{formatMillions(participant.failedValue)}</td>
                </tr>
              ))}

              {filteredParticipants.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-table">
                    No participants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      {selectedParticipant && (
        <section className="participant-detail">

          <div className="participant-detail-heading">
            <div>
              <span className="overview-eyebrow">PARTICIPANT EXPOSURE</span>
              <h3>
                {selectedParticipant.name}
                <span>{selectedParticipant.id}</span>
              </h3>
            </div>

            <button onClick={() => setSelectedId(null)}>
              Close details ×
            </button>
          </div>

          <div className="participant-detail-grid">

            <div>
              <span>Total transaction value</span>
              <strong>{formatMillions(selectedParticipant.totalValue)}</strong>
            </div>

            <div>
              <span>Failed transaction value</span>
              <strong className="text-critical">
                {formatMillions(selectedParticipant.failedValue)}
              </strong>
            </div>

            <div>
              <span>Open operational cases</span>
              <strong>{formatNumber(selectedParticipant.openCases)}</strong>
            </div>

            <div>
              <span>Settlement performance</span>
              <strong>
                {selectedParticipant.settlementRate
                  .toFixed(1)
                  .replace(".", ",")}%
              </strong>
            </div>

          </div>

        </section>
      )}

      <p className="overview-disclaimer">
        Participant statistics aggregate the 20-day simulated sample.
        Transaction values are expressed in millions of euros.
        No participant-level real-world information is represented.
      </p>

    </div>
  );
}
