const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const filePath = path.join(__dirname, "../data/submissions.json");

// Prevent overlapping submission writes
let writeQueue = Promise.resolve();

function queueWrite(operation) {
  const result = writeQueue.then(operation);
  writeQueue = result.catch(() => {});
  return result;
}

// Read all saved submissions
async function getSubmissions() {
  const fileContent = await fs.readFile(filePath, "utf8");

  const submissions = JSON.parse(fileContent);

  if (!Array.isArray(submissions)) {
    throw new Error("Submission storage must contain an array.");
  }

  return submissions;
}

// Write submissions to local storage
async function writeSubmissions(submissions) {
  const temporaryPath = `${filePath}.tmp`;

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
      triageStatus: formData.aiAnalysis ? "Completed" : "Pending",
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
      throw new Error("Submission not found.");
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

module.exports = {
  getSubmissions,
  saveSubmission,
  updateSubmission,
};