const express = require("express");

const {
  getSubmissions,
  getSubmissionById,
  updateSubmission,
  createCommunicationAttempt,
  completeCommunicationAttempt,
  resolveCommunicationAttempt,
} = require("../services/submissionService");

const {
  sendClientFollowUp,
} = require("../services/emailService");

const router = express.Router();

// Supported submission statuses
const validStatuses = [
  "New",
  "Reviewed",
  "Contacted",
  "Closed",
];

// Retrieve all client submissions
router.get("/", async (req, res) => {
  try {
    const submissions = await getSubmissions();

    // Display the most recent submissions first
    submissions.sort(
      (a, b) =>
        new Date(b.submittedAt) -
        new Date(a.submittedAt)
    );

    return res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    console.error(
      "Failed to retrieve submissions:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve submissions.",
    });
  }
});

// Retrieve an individual client submission
router.get("/:id", async (req, res) => {
  try {
    const submission = await getSubmissionById(
      req.params.id
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    return res.status(200).json({
      success: true,
      submission,
    });
  } catch (error) {
    console.error(
      "Failed to retrieve submission:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve submission.",
    });
  }
});

// Update the status of a client submission
router.patch("/:id/status", async (req, res) => {
  const { status } = req.body || {};

  // Validate the requested status
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid submission status.",
    });
  }

  try {
    const submission = await updateSubmission(
      req.params.id,
      { status }
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Submission status updated successfully.",
      submission,
    });
  } catch (error) {
    console.error(
      "Failed to update submission status:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to update submission status.",
    });
  }
});

// Send a follow-up email and record communication history
router.post("/:id/email", async (req, res) => {
  const {
    requestId,
    subject,
    message,
    markContacted = false,
  } = req.body || {};

  // Validate the communication request
  if (
    typeof requestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      requestId
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid communication request ID is required.",
    });
  }

  if (
    typeof subject !== "string" ||
    !subject.trim() ||
    subject.trim().length > 200 ||
    /[\r\n]/.test(subject)
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid email subject is required.",
    });
  }

  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > 10000
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid email message is required.",
    });
  }

  if (typeof markContacted !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "Invalid markContacted value.",
    });
  }

  // Restrict manual email delivery to development test mode
  if (process.env.EMAIL_TEST_MODE === "false") {
    return res.status(403).json({
      success: false,
      message: "Manual email delivery requires test mode.",
    });
  }

  // Validate email configuration before recording an attempt
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.EMAIL_FROM ||
    !process.env.EMAIL_TEST_RECIPIENT
  ) {
    return res.status(503).json({
      success: false,
      message: "Email service configuration is incomplete.",
    });
  }

  try {
    const submission = await getSubmissionById(
      req.params.id
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    // Record the communication before contacting Resend
    const attempt = await createCommunicationAttempt(
      submission.id,
      {
        id: requestId,
        type: "FollowUp",
        recipient: submission.email,
        subject: subject.trim(),
        message: message.trim(),
        markContacted,
        testMode: true,
      }
    );

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    // Prevent sending another unresolved communication
    if (attempt.blocked) {
      return res.status(409).json({
        success: false,
        message:
          "An unresolved email attempt requires manual review.",
        communication: attempt.communication,
      });
    }

    // Handle repeated requests without sending another email
    if (attempt.duplicate) {
      const existing = attempt.communication;

      if (
        existing.subject !== subject.trim() ||
        existing.message !== message.trim() ||
        existing.markContacted !== markContacted
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This request ID belongs to a different email.",
        });
      }

      if (existing.status === "Sent") {
        return res.status(200).json({
          success: true,
          message: "This email has already been sent.",
          submission: attempt.submission,
          communication: existing,
          duplicate: true,
        });
      }

      return res.status(409).json({
        success: false,
        message:
          "This email attempt requires review before resending.",
        communication: existing,
      });
    }

    let emailResult;

    // Send the follow-up email through Resend
    try {
      emailResult = await sendClientFollowUp(
        attempt.submission,
        subject.trim(),
        message.trim(),
        `${submission.id}-${requestId}`
      );
    } catch (error) {
      console.error(
        "Follow-up email error:",
        error.message
      );

      // Delivery may be uncertain after a provider error
      try {
        await completeCommunicationAttempt(
          submission.id,
          requestId,
          {
            status: "Unknown",
            errorMessage:
              "Email acceptance could not be confirmed.",
          }
        );
      } catch (storageError) {
        console.error(
          "Failed to record email outcome:",
          storageError.message
        );
      }

      return res.status(502).json({
        success: false,
        message:
          "Email acceptance could not be confirmed. " +
          "Review the communication before resending.",
        requestId,
      });
    }

    // Record successful provider acceptance
    let updatedSubmission;

    try {
      updatedSubmission =
        await completeCommunicationAttempt(
          submission.id,
          requestId,
          {
            status: "Sent",
            providerMessageId: emailResult.id,
            actualRecipient: emailResult.actualRecipient,
            testMode: emailResult.testMode,
            sentAt: emailResult.acceptedAt,
          },
          markContacted
        );

      if (!updatedSubmission) {
        throw new Error(
          "Communication record could not be updated."
        );
      }
    } catch (error) {
      console.error(
        "Email accepted but storage update failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        emailAccepted: true,
        requestId,
        providerMessageId: emailResult.id,
        message:
          "The email provider accepted the message, " +
          "but communication history could not be updated. " +
          "Do not resend this email.",
      });
    }

    const communication =
      updatedSubmission.communicationHistory.find(
        (entry) => entry.id === requestId
      );

    return res.status(200).json({
      success: true,
      message: "Follow-up email sent successfully.",
      submission: updatedSubmission,
      communication,
    });
  } catch (error) {
    console.error(
      "Failed to process follow-up email:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to process the follow-up email.",
    });
  }
});

// Resolve an uncertain client communication
router.patch(
    "/:id/communications/:communicationId/resolve",
    async (req, res) => {
        const { resolutionStatus, resolutionNote } =
            req.body || {};

        const validResolutionStatuses = ["Sent", "Failed"];

        // Validate the requested resolution status
        if (!validResolutionStatuses.includes(resolutionStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid communication resolution status.",
            });
        }

        // Require a meaningful resolution note
        if (
            typeof resolutionNote !== "string" ||
            !resolutionNote.trim() ||
            resolutionNote.trim().length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid resolution note is required.",
            });
        }

        try {
            const result = await resolveCommunicationAttempt(
                req.params.id,
                req.params.communicationId,
                resolutionStatus,
                resolutionNote.trim()
            );

            if (!result) {
                return res.status(404).json({
                    success: false,
                    message: "Submission or communication not found.",
                });
            }

            if (result.conflict) {
                return res.status(409).json({
                    success: false,
                    message:
                        "Only Unknown communications can be resolved.",
                });
            }

            return res.status(200).json({
                success: true,
                message: "Communication resolved successfully.",
                submission: result.submission,
                communication: result.communication,
            });
        } catch (error) {
            console.error(
                "Failed to resolve communication:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Unable to resolve the communication.",
            });
        }
    }
);

module.exports = router;