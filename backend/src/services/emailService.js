const { Resend } = require("resend");

// Send an email through the Resend API
async function sendEmail({ to, subject, text, requestId }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const testMode = process.env.EMAIL_TEST_MODE !== "false";

  // Validate email service configuration
  if (!apiKey || !from) {
    throw new Error("Email service configuration is incomplete.");
  }

  // Redirect outgoing emails during development
  const recipient = testMode
    ? process.env.EMAIL_TEST_RECIPIENT
    : to;

  if (!recipient) {
    throw new Error("Email recipient is missing.");
  }

  const resend = new Resend(apiKey);

  // Send the email to the designated recipient
  const { data, error } = await resend.emails.send(
    {
      from,
      to: [recipient],
      subject: testMode ? `[TEST] ${subject}` : subject,
      text,
    },
    requestId
      ? { idempotencyKey: `aicis-follow-up-${requestId}` }
      : undefined
  );

  // Handle email provider errors
  if (error) {
    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error("Email provider did not return a message ID.");
  }

  return {
    ...data,
    intendedRecipient: to,
    actualRecipient: recipient,
    testMode,
    acceptedAt: new Date().toISOString(),
  };;
}

// Send a confirmation email to the client
async function sendClientConfirmation(submission) {
  const subject = "Deltamine - Inquiry Received";

  const text = [
    `Hi ${submission.name},`,
    "",
    "Thank you for reaching out to Deltamine.",
    "",
    "We have successfully received your inquiry regarding " +
    `${submission.service}.`,
    "",
    "A member of our practice team will review your request " +
    "and follow up with you regarding the next steps.",
    "",
    `Submission reference: ${submission.id}`,
    "",
    "Best regards,",
    "Deltamine Practice Team",
  ].join("\n");

  return sendEmail({
    to: submission.email,
    subject,
    text,
  });
}

// Send a new submission notification to the Practice Lead
async function sendPracticeLeadNotification(submission) {
  const analysis = submission.aiAnalysis;
  const priority = analysis?.priority || "Unassigned";

  const subject = `AICIS - New Client Inquiry [${priority}]`;

  const text = [
    "A new client inquiry has been received through AICIS.",
    "",
    "CLIENT INFORMATION",
    `Name: ${submission.name}`,
    `Email: ${submission.email}`,
    `Company: ${submission.company || "Not provided"}`,
    `Service: ${submission.service}`,
    "",
    "PROJECT DESCRIPTION",
    submission.description,
    "",
    "AI TRIAGE",
    `Status: ${submission.triageStatus}`,
    `Priority: ${priority}`,
    `Summary: ${analysis?.summary || "AI analysis unavailable."}`,
    "",
    "RECOMMENDED NEXT STEP",
    analysis?.recommendedNextStep ||
    "Manually review the client inquiry.",
    "",
    "SUBMISSION DETAILS",
    `Reference: ${submission.id}`,
    `Submitted at: ${submission.submittedAt}`,
    "",
    "AICIS - Deltamine Client Intake System",
  ].join("\n");

  return sendEmail({
    to: process.env.PRACTICE_LEAD_EMAIL,
    subject,
    text,
  });
}

// Send a manually composed follow-up email to the client
// Send a manually composed follow-up email to the client
async function sendClientFollowUp(
  submission,
  subject,
  message,
  requestId
) {
  return sendEmail({
    to: submission.email,
    subject,
    text: message,
    requestId,
  });
}

module.exports = {
  sendClientConfirmation,
  sendPracticeLeadNotification,
  sendClientFollowUp,
};