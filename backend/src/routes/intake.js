const express = require("express");

const {
  saveSubmission,
  updateSubmission,
} = require("../services/submissionService");

const {
  analyzeSubmission,
} = require("../services/aiService");

const {
  sendClientConfirmation,
  sendPracticeLeadNotification,
} = require("../services/emailService");

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, email, company, service, description } = req.body || {};

  // Validate required fields
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof service !== "string" ||
    typeof description !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !service.trim() ||
    !description.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Please complete all required fields.",
    });
  }

  // Validate email
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  // Validate optional company field
  if (company != null && typeof company !== "string") {
    return res.status(400).json({
      success: false,
      message: "Company must be text.",
    });
  }

  // Prepare validated submission data
  const formData = {
    name: name.trim(),
    email: email.trim(),
    company: (company || "").trim(),
    service: service.trim(),
    description: description.trim(),
  };

  // Save the submission before performing AI triage
  let submission;

  try {
    submission = await saveSubmission(formData);
  } catch (error) {
    console.error("Failed to save intake submission:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save your submission. Please try again.",
    });
  }

  // Send the client confirmation email
  let clientConfirmationStatus;

  try {
    await sendClientConfirmation(submission);
    clientConfirmationStatus = "Sent";
  } catch (error) {
    console.error("Client confirmation email failed:", error.message);
    clientConfirmationStatus = "Failed";
  }

  // Update the client confirmation email status
  try {
    submission = await updateSubmission(submission.id, {
      emailStatus: {
        clientConfirmation: clientConfirmationStatus,
      },
    });
  } catch (error) {
    console.error("Failed to update confirmation status:", error.message);
  }

  // Generate AI triage independently of submission storage
  let triageUpdates;

  try {
    const aiAnalysis = await analyzeSubmission(formData);

    triageUpdates = {
      aiAnalysis,
      triageStatus: "Completed",
    };
  } catch (error) {
    console.error("AI triage failed:", error.message);

    triageUpdates = {
      aiAnalysis: null,
      triageStatus: "Failed",
    };
  }

  // Update the saved submission with the triage results
  try {
    submission = await updateSubmission(
      submission.id,
      triageUpdates
    );
  } catch (error) {
    console.error("Failed to update AI triage results:", error.message);
  }

  // Send the Practice Lead notification email
  let practiceLeadNotificationStatus;

  try {
    await sendPracticeLeadNotification({
      ...submission,
      ...triageUpdates,
    });

    practiceLeadNotificationStatus = "Sent";
  } catch (error) {
    console.error("Practice Lead notification failed:", error.message);
    practiceLeadNotificationStatus = "Failed";
  }

  // Update the Practice Lead notification status
  try {
    submission = await updateSubmission(submission.id, {
      emailStatus: {
        practiceLeadNotification: practiceLeadNotificationStatus,
      },
    });
  } catch (error) {
    console.error("Failed to update notification status:", error.message);
  }

  // Confirm that the client's submission has been received
  return res.status(201).json({
    success: true,
    message: "Your intake form was submitted successfully.",
    submissionId: submission.id,
  });
});

module.exports = router;