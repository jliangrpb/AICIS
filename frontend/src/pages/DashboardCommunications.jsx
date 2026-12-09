import { useEffect, useState } from "react";
import { getSubmissions } from "../services/submissionApi";
import CommunicationHistory from "../components/dashboard/CommunicationHistory";

// Display centralized client communications
function DashboardCommunications() {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Retrieve submissions and their communication histories
    useEffect(() => {
        let active = true;

        async function loadCommunications() {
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

        loadCommunications();

        return () => {
            active = false;
        };
    }, [refreshKey]);

    // Combine communication histories across all submissions
    const communications = submissions.flatMap(
        (submission) =>
            (submission.communicationHistory || []).map(
                (communication) => ({
                    ...communication,
                    submissionId: submission.id,
                    clientName: submission.name,
                    clientCompany: submission.company,
                })
            )
    );

    // Calculate communication summary statistics
    const totalCommunications = communications.length;

    const sentCommunications = communications.filter(
        (communication) => communication.status === "Sent"
    ).length;

    const pendingCommunications = communications.filter(
        (communication) => communication.status === "Pending"
    ).length;

    const unknownCommunications = communications.filter(
        (communication) => communication.status === "Unknown"
    ).length;

    const failedCommunications = communications.filter(
        (communication) => communication.status === "Failed"
    ).length;

    const unresolvedCommunications =
        pendingCommunications + unknownCommunications;

    // Apply communication search and status filters
    const searchTerm = search.trim().toLowerCase();

    const filteredCommunications = communications.filter(
        (communication) => {
            const searchableFields = [
                communication.clientName,
                communication.clientCompany,
                communication.recipient,
                communication.subject,
            ];

            const matchesSearch = searchableFields.some(
                (field) =>
                    String(field || "")
                        .toLowerCase()
                        .includes(searchTerm)
            );

            const matchesStatus =
                statusFilter === "All" ||
                communication.status === statusFilter;

            return matchesSearch && matchesStatus;
        }
    );

    // Refresh communication records
    function handleRefresh() {
        setRefreshKey((previous) => previous + 1);
    }

    // Reset communication search and filters
    function handleClearFilters() {
        setSearch("");
        setStatusFilter("All");
    }

    return (
        <section className="dashboard-page">
            <div className="dashboard-communications-heading">
                <div className="dashboard-page-heading">
                    <h2>Communications</h2>

                    <p>
                        Manage client follow-ups and review outgoing
                        communication history.
                    </p>
                </div>

                <button
                    type="button"
                    className="dashboard-secondary-button"
                    onClick={handleRefresh}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <section className="dashboard-panel">
                    <div className="dashboard-empty-state">
                        <h4>Loading Communications</h4>
                        <p>Retrieving client communication records.</p>
                    </div>
                </section>
            ) : error ? (
                <section className="dashboard-panel">
                    <div className="dashboard-empty-state">
                        <h4>Unable to Load Communications</h4>

                        <p className="dashboard-error-message">
                            {error}
                        </p>

                        <button
                            type="button"
                            className="dashboard-primary-button"
                            onClick={handleRefresh}
                        >
                            Try Again
                        </button>
                    </div>
                </section>
            ) : (
                <>
                    {/* Communication summary statistics */}
                    <div className="dashboard-communication-stats">
                        <article className="dashboard-communication-stat">
                            <p>Total Communications</p>
                            <strong>{totalCommunications}</strong>
                            <span>Recorded follow-up attempts</span>
                        </article>

                        <article className="dashboard-communication-stat">
                            <p>Sent</p>

                            <strong className="communication-stat-sent">
                                {sentCommunications}
                            </strong>

                            <span>Accepted by email provider</span>
                        </article>

                        <article className="dashboard-communication-stat">
                            <p>Pending</p>

                            <strong className="communication-stat-pending">
                                {pendingCommunications}
                            </strong>

                            <span>Awaiting recorded outcome</span>
                        </article>

                        <article className="dashboard-communication-stat">
                            <p>Requires Review</p>

                            <strong className="communication-stat-unknown">
                                {unknownCommunications}
                            </strong>

                            <span>Unconfirmed email acceptance</span>
                        </article>

                        <article className="dashboard-communication-stat">
                            <p>Failed</p>

                            <strong className="communication-stat-failed">
                                {failedCommunications}
                            </strong>

                            <span>Confirmed unsuccessful attempts</span>
                        </article>
                    </div>

                    {/* Development communication notice */}
                    <p className="dashboard-test-notice">
                        Development workspace. Test emails do not
                        represent actual client contact. A Sent status
                        indicates provider acceptance, not confirmed
                        email delivery.
                    </p>

                    {/* Unresolved communication notice */}
                    {unresolvedCommunications > 0 && (
                        <p className="dashboard-communication-warning">
                            {unresolvedCommunications} unresolved
                            communication attempt(s) require attention.
                            Review these records before attempting
                            additional follow-up emails.
                        </p>
                    )}

                    {/* Centralized outgoing communication history */}
                    <section className="dashboard-panel">
                        <div className="dashboard-communications-content">
                            <div className="dashboard-communications-title">
                                <h3>Outgoing Communications</h3>

                                <p>
                                    Review manually composed follow-up emails
                                    across all client submissions.
                                </p>
                            </div>

                            {/* Communication search and filtering */}
                            <div className="dashboard-communication-filters">
                                <div>
                                    <label
                                        className="dashboard-field-label"
                                        htmlFor="communication-search"
                                    >
                                        Search Communications
                                    </label>

                                    <input
                                        id="communication-search"
                                        className="dashboard-field"
                                        type="search"
                                        placeholder="Client, company, recipient or subject"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <label
                                        className="dashboard-field-label"
                                        htmlFor="communication-status"
                                    >
                                        Communication Status
                                    </label>

                                    <select
                                        id="communication-status"
                                        className="dashboard-field"
                                        value={statusFilter}
                                        onChange={(event) =>
                                            setStatusFilter(event.target.value)
                                        }
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Sent">Sent</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Unknown">Unknown</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    className="dashboard-secondary-button"
                                    onClick={handleClearFilters}
                                >
                                    Clear Filters
                                </button>
                            </div>

                            <p className="dashboard-result-count">
                                Showing {filteredCommunications.length} of{" "}
                                {totalCommunications} communications
                            </p>

                            {filteredCommunications.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    <h4>No Communications Found</h4>

                                    <p>
                                        {totalCommunications === 0
                                            ? "Client follow-up emails will appear here after they are recorded."
                                            : "Try adjusting your search or status filters."}
                                    </p>
                                </div>
                            ) : (
                                <CommunicationHistory
                                    communications={filteredCommunications}
                                    showClient={true}
                                    showHeading={false}
                                />
                            )}
                        </div>
                    </section>
                </>
            )}
        </section>
    );
}

export default DashboardCommunications;