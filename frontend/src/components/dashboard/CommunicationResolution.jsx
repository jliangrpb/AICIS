import { useRef, useState } from "react";
import { resolveCommunication } from "../../services/submissionApi";
import useDashboardOperation from "../../context/useDashboardOperation";

// Display and manage manual communication reconciliation
function CommunicationResolution({
    submissionId,
    communication,
    onUpdate,
}) {
    // Access shared dashboard operation controls
    const {
        isOperationActive,
        startOperation,
        finishOperation,
    } = useDashboardOperation();

    const [showForm, setShowForm] = useState(false);
    const [resolutionStatus, setResolutionStatus] = useState("");
    const [resolutionNote, setResolutionNote] = useState("");
    const [verified, setVerified] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const savingRef = useRef(false);

    const validResolution =
        ["Sent", "Failed"].includes(resolutionStatus) &&
        resolutionNote.trim().length > 0 &&
        resolutionNote.trim().length <= 2000 &&
        verified;


    // Submit the verified communication resolution
    async function handleResolution(event) {
        event.preventDefault();

        if (
            savingRef.current ||
            !validResolution ||
            isOperationActive
        ) {
            return;
        }

        // Acquire the shared operation lock
        const operationId = startOperation(
            "reconciliation",
            "Resolving communication..."
        );

        if (!operationId) {
            return;
        }

        savingRef.current = true;
        setSaving(true);
        setError("");

        try {
            const result = await resolveCommunication(
                submissionId,
                communication.id,
                {
                    resolutionStatus,
                    resolutionNote: resolutionNote.trim(),
                }
            );

            onUpdate(result.submission);
            setShowForm(false);
        } catch (err) {
            setError(
                `${err.message} Refresh the submission before trying again.`
            );
        } finally {
            savingRef.current = false;
            setSaving(false);
            finishOperation(operationId);
        }
    }

    // Cancel and reset the resolution form
    function handleCancel() {
        setShowForm(false);
        setResolutionStatus("");
        setResolutionNote("");
        setVerified(false);
        setError("");
    }

    return (
        <div className="dashboard-resolution-container">
            {!showForm ? (
                <button
                    type="button"
                    className="dashboard-secondary-button"
                    onClick={() => setShowForm(true)}
                    disabled={isOperationActive}
                >
                    Resolve Communication
                </button>
            ) : (
                <form
                    className="dashboard-resolution-form"
                    onSubmit={handleResolution}
                >
                    <h4>Resolve Communication</h4>

                    <p className="dashboard-resolution-description">
                        Verify the original email outcome before
                        resolving this communication. This action
                        does not send another email.
                    </p>

                    {/* Verified communication outcome */}
                    <fieldset
                        className="dashboard-resolution-options"
                        disabled={saving}
                    >
                        <legend>Communication Outcome</legend>

                        <label className="dashboard-checkbox-label">
                            <input
                                type="radio"
                                name={`resolution-${communication.id}`}
                                value="Failed"
                                checked={resolutionStatus === "Failed"}
                                onChange={(event) => {
                                    setResolutionStatus(
                                        event.target.value
                                    );
                                    setVerified(false);
                                }}
                            />

                            Confirmed not sent
                        </label>

                        <label className="dashboard-checkbox-label">
                            <input
                                type="radio"
                                name={`resolution-${communication.id}`}
                                value="Sent"
                                checked={resolutionStatus === "Sent"}
                                onChange={(event) => {
                                    setResolutionStatus(
                                        event.target.value
                                    );
                                    setVerified(false);
                                }}
                            />

                            Confirmed provider acceptance
                        </label>
                    </fieldset>

                    {/* Required reconciliation notes */}
                    <div>
                        <label
                            className="dashboard-field-label"
                            htmlFor={`resolution-note-${communication.id}`}
                        >
                            Resolution Notes
                        </label>

                        <textarea
                            id={`resolution-note-${communication.id}`}
                            className="dashboard-field dashboard-resolution-note"
                            placeholder="Explain how the email outcome was verified..."
                            value={resolutionNote}
                            maxLength={2000}
                            rows={4}
                            required
                            disabled={saving}
                            onChange={(event) =>
                                setResolutionNote(event.target.value)
                            }
                        />

                        <p className="dashboard-character-count">
                            {resolutionNote.length} / 2000 characters
                        </p>
                    </div>

                    {/* Require explicit verification */}
                    <label className="dashboard-checkbox-label">
                        <input
                            type="checkbox"
                            checked={verified}
                            disabled={saving}
                            onChange={(event) =>
                                setVerified(event.target.checked)
                            }
                        />

                        I have verified the outcome of this
                        communication.
                    </label>

                    {error && (
                        <p
                            className="dashboard-error-message"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <div className="dashboard-composer-actions">
                        <button
                            type="button"
                            className="dashboard-secondary-button"
                            onClick={handleCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="dashboard-primary-button"
                            disabled={
                                saving ||
                                !validResolution ||
                                isOperationActive
                            }
                        >
                            {saving
                                ? "Resolving..."
                                : "Confirm Resolution"}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default CommunicationResolution;
