import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    getSubmissions,
    getSubmissionById,
} from "../services/submissionApi";
import SubmissionDetails from "../components/dashboard/SubmissionDetails";
import useDashboardOperation from "../context/useDashboardOperation";
import { formatService } from "../utils/formatService";

// Display and manage client intake submissions
function DashboardSubmissions() {
    // Access shared dashboard operation state
    const { isOperationActive } = useDashboardOperation();

    // Retrieve the requested submission from the URL
    const [searchParams, setSearchParams] = useSearchParams();

    const requestedSubmissionId =
        searchParams.get("submission");

    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [search, setSearch] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const selectedId = requestedSubmissionId;
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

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

    // Retrieve the selected submission from the backend
    useEffect(() => {
        if (!selectedId) {
            return;
        }

        let active = true;

        async function loadSubmissionDetails() {
            setDetailsLoading(true);
            setDetailsError("");
            setSelectedSubmission(null);

            try {
                const data = await getSubmissionById(selectedId);

                if (active) {
                    setSelectedSubmission(data);
                }
            } catch (err) {
                if (active) {
                    setDetailsError(err.message);
                }
            } finally {
                if (active) {
                    setDetailsLoading(false);
                }
            }
        }

        loadSubmissionDetails();

        return () => {
            active = false;
        };
    }, [selectedId, refreshKey]);

    // Filter submissions using search and selected criteria
    const filteredSubmissions = submissions.filter((submission) => {
        const searchTerm = search.trim().toLowerCase();

        const searchableText = [
            submission.name,
            submission.company,
            submission.email,
            submission.service,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        const priority =
            submission.aiAnalysis?.priority || "Unassigned";

        const matchesPriority =
            priorityFilter === "All" || priority === priorityFilter;

        const matchesStatus =
            statusFilter === "All" ||
            submission.status === statusFilter;

        return matchesSearch && matchesPriority && matchesStatus;
    });

    // Synchronize the table after a submission is updated
    function handleSubmissionUpdate(updatedSubmission) {
        setSubmissions((previous) =>
            previous.map((submission) =>
                submission.id === updatedSubmission.id
                    ? updatedSubmission
                    : submission
            )
        );

        setSelectedSubmission((previous) =>
            previous?.id === updatedSubmission.id
                ? updatedSubmission
                : previous
        );
    }

    // Close the selected submission details
    function handleCloseDetails() {
        if (isOperationActive) {
            return;
        }

        setSelectedSubmission(null);
        setDetailsLoading(false);
        setDetailsError("");
        setSearchParams({});
    }

    // Refresh the submission list and selected details
    function handleRefresh() {
        if (isOperationActive) {
            return;
        }

        setRefreshKey((previous) => previous + 1);
    }

    // Reset all submission filters
    function handleClearFilters() {
        setSearch("");
        setPriorityFilter("All");
        setStatusFilter("All");
    }

    return (
        <section className="dashboard-page">
            <div className="dashboard-page-heading">
                <h2>Intake Requests</h2>

                <p>
                    Review client submissions, AI-generated analysis,
                    and inquiry statuses.
                </p>
            </div>

            {/* Submission search and filtering controls */}
            <section className="dashboard-panel dashboard-filters">
                <div className="dashboard-filter-search">
                    <label
                        className="dashboard-field-label"
                        htmlFor="submission-search"
                    >
                        Search Inquiries
                    </label>

                    <input
                        id="submission-search"
                        className="dashboard-field"
                        type="search"
                        placeholder="Search client, company, email or service..."
                        value={search}
                        disabled={isOperationActive}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <div>
                    <label
                        className="dashboard-field-label"
                        htmlFor="priority-filter"
                    >
                        Priority
                    </label>

                    <select
                        id="priority-filter"
                        className="dashboard-field"
                        value={priorityFilter}
                        onChange={(event) =>
                            setPriorityFilter(event.target.value)
                        }
                        disabled={isOperationActive}
                    >
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                        <option value="Unassigned">Unassigned</option>
                    </select>
                </div>

                <div>
                    <label
                        className="dashboard-field-label"
                        htmlFor="status-filter"
                    >
                        Status
                    </label>

                    <select
                        id="status-filter"
                        className="dashboard-field"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                        disabled={isOperationActive}
                    >
                        <option value="All">All Statuses</option>
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>

                <button
                    className="dashboard-secondary-button"
                    onClick={handleClearFilters}
                    disabled={isOperationActive}
                >
                    Clear Filters
                </button>
            </section>

            <div
                className={`dashboard-submission-workspace ${selectedId ? "has-selection" : ""
                    }`}
            >
                {/* Client submission list */}
                <section className="dashboard-panel">
                    <div className="dashboard-panel-heading">
                        <div>
                            <h3>All Intake Requests</h3>

                            <p className="dashboard-result-count">
                                {loading || error
                                    ? "Submission records"
                                    : `${filteredSubmissions.length} of ${submissions.length} submissions`}
                            </p>
                        </div>

                        <button
                            className="dashboard-secondary-button"
                            onClick={handleRefresh}
                            disabled={isOperationActive}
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
                                onClick={handleRefresh}
                                disabled={isOperationActive}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredSubmissions.length === 0 ? (
                        <div className="dashboard-empty-state">
                            <h4>
                                {submissions.length === 0
                                    ? "No intake requests found"
                                    : "No matching inquiries"}
                            </h4>

                            <p>
                                {submissions.length === 0
                                    ? "New client submissions will appear here."
                                    : "Try adjusting your search or filters."}
                            </p>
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
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredSubmissions.map((submission) => (
                                        <tr
                                            key={submission.id}
                                            className={
                                                selectedId === submission.id
                                                    ? "dashboard-selected-row"
                                                    : ""
                                            }
                                        >
                                            <td>
                                                <strong>{submission.name}</strong>

                                                <span className="dashboard-table-secondary">
                                                    {submission.company || "Independent Client"}
                                                </span>

                                                <span className="dashboard-table-secondary">
                                                    {submission.email}
                                                </span>
                                            </td>

                                            <td>{formatService(submission.service)}</td>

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

                                            <td>
                                                <button
                                                    className="dashboard-view-button"
                                                    onClick={() => {
                                                        if (isOperationActive) {
                                                            return;
                                                        }

                                                        setSearchParams({ submission: submission.id });
                                                    }}
                                                    aria-label={`View details for ${submission.name}`}
                                                    disabled={isOperationActive}
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Selected client submission details */}
                {selectedId && (
                    <>
                        {detailsLoading ? (
                            <section className="dashboard-panel">
                                <div className="dashboard-empty-state">
                                    <h4>Loading submission details...</h4>
                                </div>
                            </section>
                        ) : detailsError ? (
                            <section className="dashboard-panel">
                                <div className="dashboard-empty-state">
                                    <h4>Unable to load submission details</h4>
                                    <p>{detailsError}</p>

                                    <button
                                        className="dashboard-primary-button"
                                        onClick={handleRefresh}
                                        disabled={isOperationActive}
                                    >
                                        Try Again
                                    </button>

                                    <button
                                        className="dashboard-secondary-button"
                                        onClick={handleCloseDetails}
                                    >
                                        Close
                                    </button>
                                </div>
                            </section>
                        ) : selectedSubmission?.id === selectedId ? (
                            <SubmissionDetails
                                key={`${selectedSubmission.id}-${refreshKey}`}
                                submission={selectedSubmission}
                                onUpdate={handleSubmissionUpdate}
                                onClose={handleCloseDetails}
                            />
                        ) : null}
                    </>
                )}
            </div>
        </section>
    );
}

export default DashboardSubmissions;