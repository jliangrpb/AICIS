import { useEffect, useState } from "react";
import { getSubmissions } from "../services/submissionApi";

// Display and manage client intake submissions
function DashboardSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Retrieve all client intake submissions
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

  return (
    <section className="dashboard-page">
      <div className="dashboard-page-heading">
        <h2>Intake Requests</h2>
        <p>
          Review client submissions, AI-generated analysis,
          and inquiry statuses.
        </p>
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h3>All Intake Requests</h3>

            <p className="dashboard-result-count">
              {loading || error
                ? "Submission records"
                : `${submissions.length} total submissions`}
            </p>
          </div>

          <button
            className="dashboard-secondary-button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="dashboard-empty-state">
            <h4>Loading intake requests...</h4>
            <p>Retrieving submission data from the backend.</p>
          </div>
        ) : error ? (
          <div className="dashboard-empty-state">
            <h4>Unable to load intake requests</h4>
            <p>{error}</p>

            <button
              className="dashboard-primary-button"
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
            >
              Try Again
            </button>
          </div>
        ) : submissions.length === 0 ? (
          <div className="dashboard-empty-state">
            <h4>No intake requests found</h4>
            <p>New client submissions will appear here.</p>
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
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <strong>{submission.name}</strong>

                      <span className="dashboard-table-secondary">
                        {submission.company || "Independent Client"}
                      </span>

                      <span className="dashboard-table-secondary">
                        {submission.email}
                      </span>
                    </td>

                    <td>{submission.service}</td>

                    <td>
                      <span
                        className={`dashboard-priority ${(
                          submission.aiAnalysis?.priority ||
                          "Unassigned"
                        ).toLowerCase()}`}
                      >
                        {submission.aiAnalysis?.priority ||
                          "Unassigned"}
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

export default DashboardSubmissions;