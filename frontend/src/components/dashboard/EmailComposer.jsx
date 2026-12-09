import { useState } from "react";
import { sendFollowUpEmail } from "../../services/submissionApi";
import useDashboardOperation from "../../context/useDashboardOperation";

// Display and manage the client follow-up email composer
function EmailComposer({ submission, onUpdate, onClose }) {
    // Access shared dashboard operation controls
    const {
        isOperationActive,
        startOperation,
        finishOperation,
    } = useDashboardOperation();
    const [subject, setSubject] = useState(
        "Following up on your Deltamine inquiry"
    );

    const [message, setMessage] = useState(
        [
            `Hi ${submission.name},`,
            "",
            `Thank you for reaching out to Deltamine regarding your inquiry about ${submission.service}.`,
            "",
            "I would like to learn more about your requirements and discuss potential next steps.",
            "",
            "Please let me know your availability for an initial consultation.",
            "",
            "Best regards,",
            "Deltamine Practice Team",
        ].join("\n")
    );

    const [markContacted, setMarkContacted] = useState(
        submission.status !== "Closed"
    );

    const [preview, setPreview] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [sendAttempted, setSendAttempted] = useState(false);
    const [requestId] = useState(() => crypto.randomUUID());

    const validDraft =
        subject.trim().length > 0 &&
        subject.trim().length <= 200 &&
        !/[\r\n]/.test(subject) &&
        message.trim().length > 0 &&
        message.trim().length <= 10000;

    // Review the outgoing email before sending
    function handlePreview(event) {
        event.preventDefault();

        if (!validDraft || sendAttempted) {
            return;
        }

        setError("");
        setPreview(true);
    }


    // Send the confirmed follow-up email
    async function handleSend() {
        if (
            sending ||
            sendAttempted ||
            !validDraft ||
            isOperationActive
        ) {
            return;
        }

        // Acquire the shared operation lock
        const operationId = startOperation(
            "email",
            "Sending follow-up email..."
        );

        if (!operationId) {
            return;
        }

        setSending(true);
        setSendAttempted(true);
        setError("");

        try {
            const result = await sendFollowUpEmail(
                submission.id,
                {
                    requestId,
                    subject: subject.trim(),
                    message: message.trim(),
                    markContacted,
                }
            );

            onUpdate(result.submission);
            onClose();
        } catch (err) {
            setError(
                `${err.message} Refresh the submission and review its communication history before attempting another email.`
            );
        } finally {
            setSending(false);
            finishOperation(operationId);
        }
    }

    return (
        <section className="dashboard-email-composer">
            <div className="dashboard-composer-heading">
                <h4>Compose Follow-Up</h4>

                <button
                    type="button"
                    className="dashboard-secondary-button"
                    onClick={onClose}
                    disabled={sending}
                >
                    Close
                </button>
            </div>

            <p className="dashboard-test-notice">
                Development test mode is enabled. Emails are
                redirected to the configured test recipient.
            </p>

            {!preview ? (
                <form
                    className="dashboard-email-form"
                    onSubmit={handlePreview}
                >
                    {/* Intended client recipient */}
                    <div>
                        <label
                            className="dashboard-field-label"
                            htmlFor="email-recipient"
                        >
                            Intended Recipient
                        </label>

                        <input
                            id="email-recipient"
                            className="dashboard-field"
                            type="email"
                            value={submission.email}
                            readOnly
                        />
                    </div>

                    {/* Email subject */}
                    <div>
                        <label
                            className="dashboard-field-label"
                            htmlFor="email-subject"
                        >
                            Subject
                        </label>

                        <input
                            id="email-subject"
                            className="dashboard-field"
                            type="text"
                            value={subject}
                            maxLength={200}
                            required
                            onChange={(event) =>
                                setSubject(event.target.value)
                            }
                        />
                    </div>

                    {/* Editable email message */}
                    <div>
                        <label
                            className="dashboard-field-label"
                            htmlFor="email-message"
                        >
                            Message
                        </label>

                        <textarea
                            id="email-message"
                            className="dashboard-field dashboard-email-message"
                            value={message}
                            maxLength={10000}
                            rows={12}
                            required
                            onChange={(event) =>
                                setMessage(event.target.value)
                            }
                        />

                        <p className="dashboard-character-count">
                            {message.length} / 10000 characters
                        </p>
                    </div>

                    {/* Optional submission status update */}
                    <label className="dashboard-checkbox-label">
                        <input
                            type="checkbox"
                            checked={markContacted}
                            disabled={submission.status === "Closed"}
                            onChange={(event) =>
                                setMarkContacted(event.target.checked)
                            }
                        />

                        Mark submission as Contacted after sending
                    </label>

                    <button
                        type="submit"
                        className="dashboard-primary-button"
                        disabled={
                            !validDraft ||
                            sending ||
                            sendAttempted ||
                            isOperationActive
                        }
                    >
                        Review & Send
                    </button>
                </form>
            ) : (
                <div className="dashboard-email-preview">
                    <h4>Review Outgoing Email</h4>

                    <p>
                        <strong>Intended recipient:</strong>{" "}
                        {submission.email}
                    </p>

                    <p>
                        <strong>Subject:</strong> {subject.trim()}
                    </p>

                    <div className="dashboard-email-preview-message">
                        {message.trim()}
                    </div>

                    <p className="dashboard-preview-note">
                        {markContacted
                            ? "The submission will be marked as Contacted."
                            : "The submission status will remain unchanged."}
                    </p>

                    <div className="dashboard-composer-actions">
                        <button
                            type="button"
                            className="dashboard-secondary-button"
                            onClick={() => setPreview(false)}
                            disabled={sending || sendAttempted}
                        >
                            Back to Editing
                        </button>

                        <button
                            type="button"
                            className="dashboard-primary-button"
                            onClick={handleSend}
                            disabled={
                                sending ||
                                sendAttempted ||
                                isOperationActive
                            }
                        >
                            {sending ? "Sending..." : "Confirm Send"}
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <p
                    className="dashboard-error-message"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </section>
    );
}

export default EmailComposer;