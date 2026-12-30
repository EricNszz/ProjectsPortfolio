
import { useState } from "react";
import "./workstation.css";

import OperationalOverview from "./OperationalOverview";
import FailManagement from "./FailManagement";
import Participants from "./Participants";
import Reconciliation from "./Reconciliation";
import RequestsWorkflow from "./RequestsWorkflow";
import Penalties from "./Penalties";

const navigation = [
  {
    group: "SETTLEMENT",
    items: [
      { id: "overview", label: "Operational Overview", code: "01" },
      { id: "fails", label: "Fail Management", code: "02" },
      { id: "participants", label: "Participants", code: "03" },
    ],
  },
  {
    group: "CONTROL",
    items: [
      { id: "reconciliation", label: "Reconciliation", code: "04" },
      { id: "workflow", label: "Requests & Workflow", code: "05" },
      { id: "penalties", label: "Penalty Monitoring", code: "06" },
    ],
  },
];

const pageTitles = {
  overview: "Operational Overview",
  fails: "Fail Management",
  participants: "Participants",
  reconciliation: "Reconciliation",
  workflow: "Requests & Workflow",
  penalties: "Penalty Monitoring",
};

export default function SettlementWorkstation({ onExit }) {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <main className="settlement-workstation">
      <header className="workstation-topbar">
        <div className="workstation-brand">
          <div className="workstation-brand-mark">S</div>
          <div>
            <div className="workstation-brand-name">
              SETTLEMENT OPERATIONS
            </div>
            <div className="workstation-brand-subtitle">
              Securities Services · Milan
            </div>
          </div>
        </div>

        <div className="workstation-topbar-center">
          <span className="environment-indicator">
            SIMULATED ENVIRONMENT
          </span>
        </div>

        <div className="workstation-topbar-right">
          <div className="workstation-system-status">
            <span className="status-dot" />
            SYSTEM ONLINE
          </div>

          <button className="workstation-exit" onClick={onExit}>
            Exit workstation <span>×</span>
          </button>
        </div>
      </header>

      <div className="workstation-body">
        <aside className="workstation-sidebar">
          <div className="sidebar-context">
            <span className="sidebar-label">
              OPERATING ENVIRONMENT
            </span>
            <strong>Euronext Milan</strong>
            <span>T2S · Settlement processing</span>
          </div>

          <nav className="workstation-navigation">
            {navigation.map((group) => (
              <div className="navigation-group" key={group.group}>
                <div className="navigation-group-title">
                  {group.group}
                </div>

                {group.items.map((item) => (
                  <button
                    key={item.id}
                    className={`navigation-item ${
                      activeSection === item.id ? "active" : ""
                    }`}
                    onClick={() => setActiveSection(item.id)}
                  >
                    <span className="navigation-item-code">
                      {item.code}
                    </span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div className="sidebar-footer">
            <span className="sidebar-label">PLATFORM</span>
            <strong>Post-Trade Monitoring</strong>
            <span>Portfolio simulation · 2026</span>
          </div>
        </aside>

        <section className="workstation-content">
          <div className="workspace-heading">
            <div>
              <div className="workspace-breadcrumb">
                SETTLEMENT OPERATIONS / {activeSection.toUpperCase()}
              </div>
              <h1>{pageTitles[activeSection]}</h1>
            </div>

            <div className="workspace-date">
              <span>BUSINESS DATE</span>
              <strong>28 DEC 2026</strong>
            </div>
          </div>

          <div className="workspace-module">
            <div hidden={activeSection !== "overview"}>
              <OperationalOverview />
            </div>

            <div hidden={activeSection !== "fails"}>
              <FailManagement />
            </div>

            <div hidden={activeSection !== "participants"}>
              <Participants />
            </div>

            <div hidden={activeSection !== "reconciliation"}>
              <Reconciliation />
            </div>

            <div hidden={activeSection !== "workflow"}>
              <RequestsWorkflow />
            </div>

            <div hidden={activeSection !== "penalties"}>
              <Penalties />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
