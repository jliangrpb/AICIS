
const express = require("express");

const {
  getSubmissions,
  getSubmissionById,
  updateSubmission,
} = require("../services/submissionService");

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

module.exports = router;