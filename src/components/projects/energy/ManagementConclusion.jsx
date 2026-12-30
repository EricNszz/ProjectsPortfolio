
const priorities = [
  {
    number: "01",
    title: "Stop customer losses",
    description:
      "Develop targeted retention offers for customers at risk of leaving.",
    kpi: "Monthly churn rate",
  },
  {
    number: "02",
    title: "Defend margins",
    description:
      "Monitor profitability by customer segment and commercial portfolio.",
    kpi: "Margin per unit sold",
  },
  {
    number: "03",
    title: "Contain operating costs",
    description:
      "Improve cost efficiency while protecting service quality.",
    kpi: "Operating cost per customer",
  },
  {
  number: "04",
  title: "Separate recurring performance",
  description:
    "Distinguish reported EBITDA from one-off contributions and favourable market conditions.",
  kpi: "EBITDA excluding one-offs and favourable market factors",
},
];

function ManagementConclusion() {
  return (
    <section className="energy-section management-conclusion">
      <div className="energy-section-heading">
        <span className="energy-eyebrow">06 — MANAGEMENT PERSPECTIVE</span>

        <h3>A record that should not be taken for granted</h3>

        <p>
          Alfa Energia achieved its highest EBITDA, but the quality
          of growth deserves closer scrutiny. Favourable margins and
          non-recurring contributions supported the result while the
          customer base continued to decline.
        </p>
      </div>

      <div className="energy-management-priorities">
        {priorities.map((priority) => (
          <article className="energy-priority" key={priority.number}>
            <span className="energy-priority-number">
              {priority.number}
            </span>

            <div>
              <h4>{priority.title}</h4>
              <p>{priority.description}</p>

              <span className="energy-priority-kpi">
                MONITORING KPI · {priority.kpi}
              </span>
            </div>
          </article>
        ))}
      </div>

      <p className="energy-section-caption">
        Management priorities derived from the 2025 performance analysis.
      </p>
    </section>
  );
}

export default ManagementConclusion;
