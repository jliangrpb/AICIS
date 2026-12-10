import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSubmissions } from "../services/submissionApi";
import { formatService } from "../utils/formatService";

// Display the Practice Lead overview and submission statistics
function DashboardOverview() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Retrieve submission data from the backend
  useEffect(() => {
    let active = true;

    async function loadSubmissions() {
      setLoading(true);
      setError("");

      try {
        const data = await getSubmissions();

        if (active) {
          setSubmissions(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSubmissions();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Calculate dashboard statistics from submission data
  const statistics = [
    {
      label: "Total Inquiries",
      value: submissions.length,
      type: "total",
    },
    {
      label: "New Inquiries",
      value: submissions.filter(
        (submission) => submission.status === "New"
      ).length,
      type: "new",
    },
    {
      label: "High Priority",
      value: submissions.filter(
        (submission) => submission.aiAnalysis?.priority === "High"
      ).length,
      type: "high",
    },
    {
      label: "Contacted",
      value: submissions.filter(
        (submission) => submission.status === "Contacted"
      ).length,
      type: "contacted",
    },
  ];

  // Display the five most recent client inquiries
  const recentSubmissions = submissions.slice(0, 5);

  return (
    <section className="dashboard-page">
      <div className="dashboard-page-heading">
        <h2>Practice Overview</h2>
        <p>
          Monitor client inquiries, review AI-generated insights,
          and manage follow-up actions.
        </p>
      </div>

      <div className="dashboard-statistics">
        {statistics.map((statistic) => (
          <div
            key={statistic.type}
            className={`dashboard-stat-card ${statistic.type}`}
          >
            <span>{statistic.label}</span>
            <strong>
              {loading || error ? "—" : statistic.value}
            </strong>
          </div>
        ))}
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <h3>Recent Inquiries</h3>

          <Link
            to="/dashboard/submissions"
            className="dashboard-text-link"
          >
            View all requests
          </Link>
        </div>

        {loading ? (
          <div className="dashboard-empty-state">
            <h4>Loading inquiries...</h4>
            <p>Retrieving submission data from the backend.</p>
          </div>
        ) : error ? (
          <div className="dashboard-empty-state">
            <h4>Unable to load inquiries</h4>
            <p>{error}</p>

            <button
              className="dashboard-primary-button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
            >
              Try Again
            </button>
          </div>
        ) : recentSubmissions.length === 0 ? (
          <div className="dashboard-empty-state">
            <h4>No client inquiries yet</h4>
            <p>New submissions will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>

              <tbody>
                {recentSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <strong>{submission.name}</strong>
                      <span className="dashboard-table-secondary">
                        {submission.company || "Independent Client"}
                      </span>
                    </td>

                    <td>{formatService(submission.service)}</td>

                    <td>
                      <span
                        className={`dashboard-priority ${
                          (
                            submission.aiAnalysis?.priority ||
                            "Unassigned"
                          ).toLowerCase()
                        }`}
                      >
                        {submission.aiAnalysis?.priority || "Unassigned"}
                      </span>
                    </td>

                    <td>
                      <span className="dashboard-status">
                        {submission.status}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        submission.submittedAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardOverview;