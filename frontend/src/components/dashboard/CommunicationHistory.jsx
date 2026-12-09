import { Link } from "react-router-dom";
import CommunicationResolution from "./CommunicationResolution";
// Display recorded follow-up communications
function CommunicationHistory({
    communications = [],
    showClient = false,
    showHeading = true,
    submissionId,
    onUpdate,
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
                                    {communication.resolution
                                        ? "Provider acceptance manually verified."
                                        : "Accepted by email provider."}
                                </p>
                            )}

                            {(communication.status === "Pending" ||
                                communication.status === "Unknown") && (
                                    <p className="dashboard-communication-warning">
                                        Email acceptance has not been confirmed.
                                        Manual review is required before resending.
                                    </p>
                                )}


                            {/* Manual communication reconciliation */}
                            {communication.status === "Unknown" &&
                                submissionId &&
                                onUpdate && (
                                    <CommunicationResolution
                                        submissionId={submissionId}
                                        communication={communication}
                                        onUpdate={onUpdate}
                                    />
                                )}

                            {/* Confirmed communication failure */}
                            {communication.status === "Failed" && (
                                <p className="dashboard-communication-meta">
                                    Email confirmed not accepted by the provider.
                                </p>
                            )}

                            {/* Recorded communication resolution */}
                            {communication.resolution && (
                                <div className="dashboard-resolution-record">
                                    <h5>Manual Resolution</h5>

                                    <p>
                                        <strong>Previous status:</strong>{" "}
                                        {communication.resolution.previousStatus}
                                    </p>

                                    <p>
                                        <strong>Resolved status:</strong>{" "}
                                        {communication.resolution.resolvedStatus}
                                    </p>

                                    <p>
                                        <strong>Resolved at:</strong>{" "}
                                        {new Date(
                                            communication.resolution.resolvedAt
                                        ).toLocaleString()}
                                    </p>

                                    {communication.errorMessage && (
                                        <p>
                                            <strong>Original error:</strong>{" "}
                                            {communication.errorMessage}
                                        </p>
                                    )}

                                    <p className="dashboard-resolution-record-note">
                                        <strong>Resolution notes:</strong>{" "}
                                        {communication.resolution.note}
                                    </p>
                                </div>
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