import { useState } from "react";
import { updateSubmissionStatus } from "../../services/submissionApi";
import EmailComposer from "./EmailComposer";
import CommunicationHistory from "./CommunicationHistory";
import useDashboardOperation from "../../context/useDashboardOperation";
import { formatService } from "../../utils/formatService";

// Display individual submission details and manage inquiry status
function SubmissionDetails({ submission, onUpdate, onClose }) {
    // Access shared dashboard operation controls
    const {
        isOperationActive,
        startOperation,
        finishOperation,
    } = useDashboardOperation();
    const [status, setStatus] = useState(submission.status);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showComposer, setShowComposer] = useState(false);

    const validStatuses = [
        "New",
        "Reviewed",
        "Contacted",
        "Closed",
    ];

    const analysis = submission.aiAnalysis;
    const priority = analysis?.priority || "Unassigned";

    // Check for unresolved email attempts
    const hasUnresolvedCommunication =
        submission.communicationHistory?.some(
            (communication) =>
                communication.status === "Pending" ||
                communication.status === "Unknown"
        ) || false;


    // Update the current submission status
    async function handleStatusUpdate() {
        if (
            saving ||
            showComposer ||
            isOperationActive ||
            status === submission.status
        ) {
            return;
        }

        // Acquire the shared operation lock
        const operationId = startOperation(
            "status",
            "Updating submission status..."
        );

        if (!operationId) {
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const updatedSubmission =
                await updateSubmissionStatus(
                    submission.id,
                    status
                );

            onUpdate(updatedSubmission);
            setStatus(updatedSubmission.status);
            setSuccess("Submission status updated successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
            finishOperation(operationId);
        }
    }

    // Synchronize submission data after sending a follow-up email
    function handleEmailUpdate(updatedSubmission) {
        onUpdate(updatedSubmission);
        setStatus(updatedSubmission.status);
        setError("");
        setSuccess("Follow-up test email accepted successfully.");
    }

    // Synchronize submission data after resolving a communication
    function handleCommunicationResolution(updatedSubmission) {
        onUpdate(updatedSubmission);
        setStatus(updatedSubmission.status);
        setError("");
        setSuccess("Communication resolved successfully.");
    }

    return (
        <section className="dashboard-panel dashboard-details">
            <div className="dashboard-panel-heading">
                <h3>Submission Details</h3>

                <button
                    className="dashboard-secondary-button"
                    onClick={onClose}
                    disabled={isOperationActive}
                >
                    Close
                </button>
            </div>

            <div className="dashboard-details-content">
                {/* Client information */}
                <div className="dashboard-detail-section">
                    <h4>Client Information</h4>

                    <dl className="dashboard-detail-grid">
                        <div>
                            <dt>Full Name</dt>
                            <dd>{submission.name}</dd>
                        </div>

                        <div>
                            <dt>Email Address</dt>
                            <dd>{submission.email}</dd>
                        </div>

                        <div>
                            <dt>Company</dt>
                            <dd>{submission.company || "Not provided"}</dd>
                        </div>

                        <div>
                            <dt>Service</dt>
                            <dd>{formatService(submission.service)}</dd>
                        </div>

                        <div>
                            <dt>Submitted</dt>
                            <dd>
                                {new Date(
                                    submission.submittedAt
                                ).toLocaleString()}
                            </dd>
                        </div>

                        <div>
                            <dt>Reference ID</dt>
                            <dd>{submission.id}</dd>
                        </div>
                    </dl>
                </div>

                {/* Original client inquiry */}
                <div className="dashboard-detail-section">
                    <h4>Project Description</h4>

                    <p className="dashboard-description">
                        {submission.description}
                    </p>
                </div>

                {/* AI-generated submission analysis */}
                <div className="dashboard-analysis-panel">
                    <h4>AI-Generated Analysis</h4>

                    <div className="dashboard-analysis-meta">
                        <span>Triage: {submission.triageStatus}</span>

                        <span
                            className={`dashboard-priority ${priority.toLowerCase()}`}
                        >
                            {priority}
                        </span>
                    </div>

                    <h5>Summary</h5>

                    <p>
                        {analysis?.summary || "AI analysis unavailable."}
                    </p>

                    <h5>Recommended Next Step</h5>

                    <p>
                        {analysis?.recommendedNextStep ||
                            "Manually review the client inquiry."}
                    </p>

                    <p className="dashboard-ai-disclaimer">
                        AI-generated recommendations require human review.
                    </p>
                </div>

                {/* Automated email notification statuses */}
                <div className="dashboard-detail-section">
                    <h4>Email Notifications</h4>

                    <dl className="dashboard-detail-grid">
                        <div>
                            <dt>Client Confirmation</dt>
                            <dd>
                                {submission.emailStatus?.clientConfirmation ||
                                    "Pending"}
                            </dd>
                        </div>

                        <div>
                            <dt>Practice Lead Notification</dt>
                            <dd>
                                {submission.emailStatus?.practiceLeadNotification ||
                                    "Pending"}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Client follow-up communications */}
                <div className="dashboard-detail-section">
                    <h4>Client Communications</h4>

                    <p className="dashboard-description">
                        Compose and send a follow-up email directly
                        from the Practice Lead workspace.
                    </p>

                    {hasUnresolvedCommunication ? (
                        <p className="dashboard-communication-warning">
                            An unresolved email attempt requires manual
                            review before another email can be sent.
                            Review the Communication History section below
                            to determine whether the attempt can be resolved.
                        </p>
                    ) : (
                        <>
                            {!showComposer && (
                                <button
                                    type="button"
                                    className="dashboard-primary-button"
                                    onClick={() => {
                                        setShowComposer(true);
                                        setSuccess("");
                                    }}
                                    disabled={saving || isOperationActive}
                                >
                                    Email Client
                                </button>
                            )}

                            {showComposer && (
                                <EmailComposer
                                    submission={submission}
                                    onUpdate={handleEmailUpdate}
                                    onClose={() => setShowComposer(false)}
                                />
                            )}
                        </>
                    )}
                </div>

                {/* Recorded client follow-up communications */}
                <CommunicationHistory
                    communications={submission.communicationHistory || []}
                    submissionId={submission.id}
                    onUpdate={handleCommunicationResolution}
                />

                {/* Submission status management */}
                <div className="dashboard-detail-section">
                    <h4>Manage Submission Status</h4>

                    <label
                        className="dashboard-field-label"
                        htmlFor="submission-status"
                    >
                        Current Status
                    </label>

                    <select
                        id="submission-status"
                        className="dashboard-field"
                        value={status}
                        disabled={
                            saving ||
                            showComposer ||
                            isOperationActive
                        }
                        onChange={(event) => {
                            setStatus(event.target.value);
                            setSuccess("");
                            setError("");
                        }}
                    >
                        {validStatuses.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>

                    <button
                        className="dashboard-primary-button"
                        onClick={handleStatusUpdate}
                        disabled={
                            saving ||
                            showComposer ||
                            isOperationActive ||
                            status === submission.status
                        }
                    >
                        {saving ? "Saving..." : "Save Status"}
                    </button>

                    {error && (
                        <p className="dashboard-error-message" role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="dashboard-success-message" role="status">
                            {success}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}

export default SubmissionDetails;