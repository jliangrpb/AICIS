const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const filePath = path.join(__dirname, "../data/submissions.json");

// Prevent overlapping submission writes
let writeQueue = Promise.resolve();

function queueWrite(operation) {
  const result = writeQueue.then(operation);
  writeQueue = result.catch(() => { });
  return result;
}

// Normalize older submission records for dashboard compatibility
function normalizeSubmission(submission) {
  return {
    ...submission,
    status: submission.status || "New",
    updatedAt: submission.updatedAt || submission.submittedAt,
    triageStatus:
      submission.triageStatus ||
      (submission.aiAnalysis ? "Completed" : "Pending"),
    aiAnalysis: submission.aiAnalysis || null,
    emailStatus: {
      clientConfirmation: "Pending",
      practiceLeadNotification: "Pending",
      ...submission.emailStatus,
    },
    communicationHistory: Array.isArray(
      submission.communicationHistory
    )
      ? submission.communicationHistory
      : [],
  };
}

// Read all saved submissions
async function getSubmissions() {
  let fileContent;

  try {
    fileContent = await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }

  const submissions = JSON.parse(fileContent);

  if (!Array.isArray(submissions)) {
    throw new Error("Submission storage must contain an array.");
  }

  return submissions.map(normalizeSubmission);
}

// Retrieve an individual submission by ID
async function getSubmissionById(id) {
  const submissions = await getSubmissions();

  return (
    submissions.find((submission) => submission.id === id) ||
    null
  );
}

// Write submissions to local storage
async function writeSubmissions(submissions) {
  const temporaryPath = `${filePath}.tmp`;

  await fs.mkdir(path.dirname(filePath), {
    recursive: true,
  });

  await fs.writeFile(
    temporaryPath,
    JSON.stringify(submissions, null, 2),
    "utf8"
  );

  await fs.rename(temporaryPath, filePath);
}

// Save a new client submission
async function saveSubmission(formData) {
  return queueWrite(async () => {
    const submissions = await getSubmissions();
    const timestamp = new Date().toISOString();

    const newSubmission = {
      id: randomUUID(),
      submittedAt: timestamp,
      updatedAt: timestamp,
      ...formData,
      status: "New",
      triageStatus: formData.aiAnalysis
        ? "Completed"
        : "Pending",
      aiAnalysis: formData.aiAnalysis || null,
      emailStatus: {
        clientConfirmation: "Pending",
        practiceLeadNotification: "Pending",
      },
      communicationHistory: [],
    };

    submissions.push(newSubmission);

    await writeSubmissions(submissions);

    return newSubmission;
  });
}

// Update an existing client submission
async function updateSubmission(id, updates) {
  return queueWrite(async () => {
    const submissions = await getSubmissions();

    const index = submissions.findIndex(
      (submission) => submission.id === id
    );

    if (index === -1) {
      return null;
    }

    const existingSubmission = submissions[index];

    const updatedSubmission = {
      ...existingSubmission,
      ...updates,
      id: existingSubmission.id,
      submittedAt: existingSubmission.submittedAt,
      updatedAt: new Date().toISOString(),
      emailStatus: {
        ...existingSubmission.emailStatus,
        ...updates.emailStatus,
      },
    };

    submissions[index] = updatedSubmission;

    await writeSubmissions(submissions);

    return updatedSubmission;
  });
}

// Record a communication attempt before sending an email
async function createCommunicationAttempt(id, communication) {
  return queueWrite(async () => {
    const submissions = await getSubmissions();

    const index = submissions.findIndex(
      (submission) => submission.id === id
    );

    if (index === -1) {
      return null;
    }

    const submission = submissions[index];

    // Prevent duplicate communication requests
    const existingCommunication =
      submission.communicationHistory.find(
        (entry) => entry.id === communication.id
      );

    if (existingCommunication) {
      return {
        submission,
        communication: existingCommunication,
        duplicate: true,
      };
    }

    // Prevent overlapping or unresolved follow-up attempts
    const unresolvedCommunication =
      submission.communicationHistory.find(
        (entry) =>
          entry.status === "Pending" ||
          entry.status === "Unknown"
      );

    if (unresolvedCommunication) {
      return {
        submission,
        communication: unresolvedCommunication,
        blocked: true,
      };
    }

    const newCommunication = {
      ...communication,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const updatedSubmission = {
      ...submission,
      updatedAt: new Date().toISOString(),
      communicationHistory: [
        ...submission.communicationHistory,
        newCommunication,
      ],
    };

    submissions[index] = updatedSubmission;

    await writeSubmissions(submissions);

    return {
      submission: updatedSubmission,
      communication: newCommunication,
      duplicate: false,
    };
  });
}

// Record the outcome of an existing communication attempt
async function completeCommunicationAttempt(
  id,
  communicationId,
  updates,
  markContacted = false
) {
  return queueWrite(async () => {
    const submissions = await getSubmissions();

    const index = submissions.findIndex(
      (submission) => submission.id === id
    );

    if (index === -1) {
      return null;
    }

    const submission = submissions[index];

    const communicationIndex =
      submission.communicationHistory.findIndex(
        (entry) => entry.id === communicationId
      );

    if (communicationIndex === -1) {
      return null;
    }

    const communicationHistory = [
      ...submission.communicationHistory,
    ];

    const existingCommunication =
      communicationHistory[communicationIndex];

    // Preserve completed communication records
    if (existingCommunication.status !== "Pending") {
      return submission;
    }

    communicationHistory[communicationIndex] = {
      ...existingCommunication,
      ...updates,
      id: existingCommunication.id,
      updatedAt: new Date().toISOString(),
    };

    // Update inquiry status only after successful sending
    const status =
      updates.status === "Sent" &&
        markContacted &&
        submission.status !== "Closed"
        ? "Contacted"
        : submission.status;

    const updatedSubmission = {
      ...submission,
      status,
      communicationHistory,
      updatedAt: new Date().toISOString(),
    };

    submissions[index] = updatedSubmission;

    await writeSubmissions(submissions);

    return updatedSubmission;
  });
}

// Resolve an uncertain communication attempt after manual review
async function resolveCommunicationAttempt(
  id,
  communicationId,
  resolutionStatus,
  resolutionNote
) {
  return queueWrite(async () => {
    const submissions = await getSubmissions();

    const index = submissions.findIndex(
      (submission) => submission.id === id
    );

    if (index === -1) {
      return null;
    }

    const submission = submissions[index];

    const communicationIndex =
      submission.communicationHistory.findIndex(
        (communication) =>
          communication.id === communicationId
      );

    if (communicationIndex === -1) {
      return null;
    }

    const existingCommunication =
      submission.communicationHistory[communicationIndex];

    // Only uncertain communication attempts can be resolved
    if (existingCommunication.status !== "Unknown") {
      return {
        conflict: true,
        communication: existingCommunication,
      };
    }

    const timestamp = new Date().toISOString();

    // Preserve the original communication and failure information
    const resolvedCommunication = {
      ...existingCommunication,
      status: resolutionStatus,
      resolution: {
        previousStatus: existingCommunication.status,
        resolvedStatus: resolutionStatus,
        note: resolutionNote,
        resolvedAt: timestamp,
      },
      updatedAt: timestamp,
    };

    const communicationHistory = [
      ...submission.communicationHistory,
    ];

    communicationHistory[communicationIndex] =
      resolvedCommunication;

    const updatedSubmission = {
      ...submission,
      communicationHistory,
      updatedAt: timestamp,
    };

    submissions[index] = updatedSubmission;

    await writeSubmissions(submissions);

    return {
      submission: updatedSubmission,
      communication: resolvedCommunication,
    };
  });
}

// Recover interrupted communication attempts during server startup
async function recoverPendingCommunications() {
  return queueWrite(async () => {
    const submissions = await getSubmissions();
    const timestamp = new Date().toISOString();
    let recoveredCount = 0;

    const updatedSubmissions = submissions.map((submission) => {
      let hasRecoveredCommunication = false;

      // Identify communication attempts interrupted by a shutdown
      const communicationHistory = submission.communicationHistory.map(
        (communication) => {
          if (communication.status !== "Pending") {
            return communication;
          }

          recoveredCount++;
          hasRecoveredCommunication = true;

          // Preserve the communication without assuming its outcome
          return {
            ...communication,
            status: "Unknown",
            errorMessage:
              "The previous server process ended before email acceptance could be confirmed.",
            updatedAt: timestamp,
          };
        }
      );

      // Preserve submissions without interrupted communications
      if (!hasRecoveredCommunication) {
        return submission;
      }

      return {
        ...submission,
        communicationHistory,
        updatedAt: timestamp,
      };
    });

    // Only update persistent storage when recovery is necessary
    if (recoveredCount > 0) {
      await writeSubmissions(updatedSubmissions);
    }

    return recoveredCount;
  });
}

module.exports = {
  saveSubmission,
  getSubmissions,
  getSubmissionById,
  updateSubmission,
  createCommunicationAttempt,
  completeCommunicationAttempt,
  resolveCommunicationAttempt,
  recoverPendingCommunications,
};