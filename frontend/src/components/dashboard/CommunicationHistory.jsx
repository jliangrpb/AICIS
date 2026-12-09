import { Link } from "react-router-dom";

// Display recorded follow-up communications
function CommunicationHistory({
    communications = [],
    showClient = false,
    showHeading = true,
}) {
    // Display the most recent communications first
    const sortedCommunications = [...communications].sort(
        (first, second) =>
            new Date(second.createdAt) -
            new Date(first.createdAt)
    );

    return (
        <section className="dashboard-detail-section">
            {showHeading && <h4>Communication History</h4>}

            {sortedCommunications.length === 0 ? (
                <p className="dashboard-history-empty">
                    No manual follow-up emails recorded.
                </p>
            ) : (
                <div className="dashboard-communication-list">
                    {sortedCommunications.map((communication) => (
                        <article
                            key={`${communication.submissionId || "local"}-${communication.id}`}
                            className="dashboard-communication-entry"
                        >
                            <div className="dashboard-communication-heading">
                                <strong>{communication.subject}</strong>

                                <span
                                    className={`dashboard-communication-status ${communication.status.toLowerCase()}`}
                                >
                                    {communication.status}
                                </span>
                            </div>

                            {/* Associated client information */}
                            {showClient && (
                                <div className="dashboard-communication-client">
                                    <strong>{communication.clientName}</strong>

                                    <span>
                                        {communication.clientCompany || "No company provided"}
                                    </span>
                                </div>
                            )}

                            <p className="dashboard-communication-meta">
                                Manual Follow-Up
                                {communication.testMode && " · Test Mode"}
                            </p>

                            <p className="dashboard-communication-meta">
                                {new Date(
                                    communication.sentAt ||
                                    communication.createdAt
                                ).toLocaleString()}
                            </p>

                            <p className="dashboard-communication-meta">
                                Intended recipient: {communication.recipient}
                            </p>

                            {communication.testMode &&
                                communication.actualRecipient && (
                                    <p className="dashboard-communication-meta">
                                        Test recipient:{" "}
                                        {communication.actualRecipient}
                                    </p>
                                )}

                            <details className="dashboard-email-history-details">
                                <summary>View email message</summary>

                                <p className="dashboard-history-message">
                                    {communication.message}
                                </p>
                            </details>

                            {communication.status === "Sent" && (
                                <p className="dashboard-communication-meta">
                                    Accepted by email provider.
                                </p>
                            )}

                            {(communication.status === "Pending" ||
                                communication.status === "Unknown") && (
                                    <p className="dashboard-communication-warning">
                                        Email acceptance has not been confirmed.
                                        Manual review is required before resending.
                                    </p>
                                )}

                            {/* Navigate to the associated client submission */}
                            {showClient && communication.submissionId && (
                                <Link
                                    className="dashboard-communication-link"
                                    to={`/dashboard/submissions?submission=${encodeURIComponent(
                                        communication.submissionId
                                    )}`}
                                >
                                    View Client Submission
                                </Link>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default CommunicationHistory;