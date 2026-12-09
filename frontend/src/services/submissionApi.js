const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";

// Handle backend API requests and responses
async function request(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    const data = await response.json();

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "An API request failed.");
    }

    return data;
}

// Retrieve all client intake submissions
export async function getSubmissions() {
    const data = await request("/submissions");

    return data.submissions;
}

// Retrieve an individual submission by ID
export async function getSubmissionById(id) {
    const data = await request(`/submissions/${id}`);

    return data.submission;
}

// Update the status of an existing submission
export async function updateSubmissionStatus(id, status) {
    const data = await request(`/submissions/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });

    return data.submission;
}

// Send a manually composed follow-up email
export async function sendFollowUpEmail(id, emailData) {
  return request(`/submissions/${id}/email`, {
    method: "POST",
    body: JSON.stringify(emailData),
  });
}

// Resolve an uncertain client communication
export async function resolveCommunication(
    submissionId,
    communicationId,
    resolutionData
) {
    return request(
        `/submissions/${submissionId}/communications/${communicationId}/resolve`,
        {
            method: "PATCH",
            body: JSON.stringify(resolutionData),
        }
    );
}
