
// Display the Practice Lead overview and submission statistics
function DashboardOverview() {
  const statistics = [
    { label: "Total Inquiries", value: "—", type: "total" },
    { label: "New Inquiries", value: "—", type: "new" },
    { label: "High Priority", value: "—", type: "high" },
    { label: "Contacted", value: "—", type: "contacted" },
  ];

  return (
    <section className="dashboard-page">
      <div className="dashboard-page-heading">
        <h2>Practice Overview</h2>
        <p>
          Monitor client inquiries, review AI-generated
          insights, and manage follow-up actions.
        </p>
      </div>

      <div className="dashboard-statistics">
        {statistics.map((statistic) => (
          <div
            key={statistic.type}
            className={`dashboard-stat-card ${statistic.type}`}
          >
            <span>{statistic.label}</span>
            <strong>{statistic.value}</strong>
          </div>
        ))}
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <h3>Recent Inquiries</h3>
        </div>

        <div className="dashboard-empty-state">
          <h4>Client inquiries</h4>
          <p>
            Submission data will appear here once the
            dashboard is connected to the backend.
          </p>
        </div>
      </section>
    </section>
  );
}

export default DashboardOverview;