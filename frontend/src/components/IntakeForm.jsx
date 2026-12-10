import { useEffect, useRef, useState } from "react";

// Define the stages of the client intake process
const intakeSteps = [
  "Contact Information",
  "Project Details",
  "Review & Submit",
];

function IntakeForm() {
  // Tracks the current step of the form
  const [step, setStep] = useState(1);

  // Stores all information entered by the user
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    service: "",
    description: "",
  });

  // Tracks the status of the submission
  const [submissionStatus, setSubmissionStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Tracks the heading displayed during intake navigation
  const headingRef = useRef(null);

  // Moves keyboard focus to the current intake section
  useEffect(() => {
    headingRef.current?.focus();
  }, [step, isSubmitted]);

  // Updates the corresponding field
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // Clear old submission errors if the user edits their information
    setSubmissionStatus("");
  }

  // Moves from Step 1 to Step 2
  function handleNext(event) {
    event.preventDefault();
    setStep(2);
  }

  // Resets the intake form for a new inquiry
  function handleReset() {
    setFormData({
      name: "",
      email: "",
      company: "",
      service: "",
      description: "",
    });

    setStep(1);
    setSubmissionStatus("");
    setIsSubmitting(false);
    setIsSubmitted(false);
  }

  // Sends the completed form to the Express backend
  async function handleSubmit() {
    if (isSubmitting || isSubmitted) return;

    setIsSubmitting(true);
    setSubmissionStatus("");

    try {
      const response = await fetch("http://localhost:5000/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Submission failed.");
      }

      setSubmissionStatus(data.message);
      setIsSubmitted(true);
    } catch (error) {
      setSubmissionStatus(
        error.message || "Could not connect to the backend."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Display the confirmation screen after a successful submission
  if (isSubmitted) {
    return (
      <div className="intake-card intake-confirmation">
        {/* Confirm that the inquiry was received */}
        <div className="intake-confirmation-heading">
          <div
            className="intake-confirmation-icon"
            aria-hidden="true"
          >
            ✓
          </div>

          <h2 ref={headingRef} tabIndex={-1}>
            Thank you for reaching out.
          </h2>

          <p role="status">
            Your inquiry has been successfully received
            by Deltamine.
          </p>
        </div>

        {/* Explain the next stages of the intake process */}
        <div className="intake-next-steps">
          <h3>What happens next?</h3>

          <div className="intake-next-step">
            <span
              className="intake-next-step-number"
              aria-hidden="true"
            >
              1
            </span>

            <div>
              <h4>Inquiry review</h4>
              <p>
                Our practice team will review your
                submitted information.
              </p>
            </div>
          </div>

          <div className="intake-next-step">
            <span
              className="intake-next-step-number"
              aria-hidden="true"
            >
              2
            </span>

            <div>
              <h4>Determine next steps</h4>
              <p>
                Our team will assess your requirements
                and determine an appropriate response.
              </p>
            </div>
          </div>

          <div className="intake-next-step">
            <span
              className="intake-next-step-number"
              aria-hidden="true"
            >
              3
            </span>

            <div>
              <h4>Follow-up</h4>
              <p>
                Any follow-up communication will use
                the email address you provided.
              </p>
            </div>
          </div>
        </div>

        {/* Allow the client to begin a separate inquiry */}
        <div className="intake-confirmation-actions">
          <button
            type="button"
            className="intake-button intake-button-primary"
            onClick={handleReset}
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="intake-card">
      {/* Display progress through the intake process */}
      <ol
        className="intake-progress"
        aria-label="Intake form progress"
      >
        {intakeSteps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = step === stepNumber;
          const isComplete = step > stepNumber;

          return (
            <li
              key={label}
              className={`intake-progress-step${isActive ? " active" : ""
                }${isComplete ? " completed" : ""}`}
              aria-current={isActive ? "step" : undefined}
            >
              <span className="intake-step-circle">
                {isComplete ? "✓" : stepNumber}
              </span>

              <span className="intake-step-label">
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Step 1: Contact Information */}
      {step === 1 && (
        <form
          className="intake-form"
          onSubmit={handleNext}
        >
          <div className="intake-section-heading">
            <p className="intake-step-count">
              Step 1 of 3
            </p>

            <h2 ref={headingRef} tabIndex={-1}>
              Contact information
            </h2>

            <p className="intake-section-description">
              Let us know who we'll be working with.
            </p>
          </div>

          <div className="intake-field">
            <label htmlFor="name">
              Full name <span className="intake-required">*</span>
            </label>

            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </div>

          <div className="intake-field">
            <label htmlFor="email">
              Email address <span className="intake-required">*</span>
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="intake-field">
            <label htmlFor="company">
              Company / Organization{" "}
              <span className="intake-optional">(optional)</span>
            </label>

            <input
              id="company"
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              placeholder="Enter your organization name"
              autoComplete="organization"
            />
          </div>

          <p className="intake-field-note">
            * Required fields
          </p>

          <div className="intake-form-actions">
            <button
              type="submit"
              className="intake-button intake-button-primary"
            >
              Continue
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Service / Project Information */}
      {step === 2 && (
        <form
          className="intake-form"
          onSubmit={(event) => {
            event.preventDefault();
            setStep(3);
          }}
        >
          <div className="intake-section-heading">
            <p className="intake-step-count">
              Step 2 of 3
            </p>

            <h2 ref={headingRef} tabIndex={-1}>
              Tell us about your project
            </h2>

            <p className="intake-section-description">
              Help our team understand your needs and
              business objectives.
            </p>
          </div>

          <div className="intake-field">
            <label htmlFor="service">
              Service interest{" "}
              <span className="intake-required">*</span>
            </label>

            <select
              id="service"
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
            >
              <option value="">Select a service</option>
              <option value="AI & Automation">AI & Automation</option>
              <option value="IT Consulting">IT Consulting</option>
              <option value="Cloud Solutions">Cloud Solutions</option>
              <option value="Other">Other / Not Sure</option>
            </select>
          </div>

          <div className="intake-field">
            <label htmlFor="description">
              Project description{" "}
              <span className="intake-required">*</span>
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your current challenges, goals, or project requirements."
              rows={5}
              aria-describedby="intake-description-guidance"
              required
            />
            {/* Discourage the inclusion of sensitive information */}
            <p
              id="intake-description-guidance"
              className="intake-privacy-guidance"
            >
              <svg
                className="intake-privacy-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="m9 12 2 2 4-4" />
              </svg>

              <span>
                Please avoid including passwords, financial account
                details, confidential records, or other sensitive
                information.
              </span>
            </p>
          </div>

          <p className="intake-field-note">
            * Required fields
          </p>

          <div className="intake-form-actions">
            <button
              type="button"
              className="intake-button intake-button-secondary"
              onClick={() => setStep(1)}
            >
              <span aria-hidden="true">←</span>
              Back
            </button>

            <button
              type="submit"
              className="intake-button intake-button-primary"
            >
              Continue
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div className="intake-form">
          <div className="intake-section-heading">
            <p className="intake-step-count">
              Step 3 of 3
            </p>

            <h2 ref={headingRef} tabIndex={-1}>
              Review your inquiry
            </h2>

            <p className="intake-section-description">
              Make sure your information is correct
              before submitting.
            </p>
          </div>

          {/* Review the client's contact information */}
          <section className="intake-review-section">
            <div className="intake-review-header">
              <h3>Contact information</h3>

              <button
                type="button"
                className="intake-edit-button"
                onClick={() => setStep(1)}
                disabled={isSubmitting}
                aria-label="Edit contact information"
              >
                Edit
              </button>
            </div>

            <dl className="intake-review-fields">
              <div className="intake-review-field">
                <dt>Full name</dt>
                <dd>{formData.name}</dd>
              </div>

              <div className="intake-review-field">
                <dt>Email address</dt>
                <dd>{formData.email}</dd>
              </div>

              <div className="intake-review-field">
                <dt>Company / Organization</dt>
                <dd>
                  {formData.company.trim() || "Not provided"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Review the client's project information */}
          <section className="intake-review-section">
            <div className="intake-review-header">
              <h3>Project details</h3>

              <button
                type="button"
                className="intake-edit-button"
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                aria-label="Edit project details"
              >
                Edit
              </button>
            </div>

            <dl className="intake-review-fields">
              <div className="intake-review-field">
                <dt>Service interest</dt>
                <dd>
                  {formData.service === "Other"
                    ? "Other / Not Sure"
                    : formData.service}
                </dd>
              </div>

              <div className="intake-review-field">
                <dt>Project description</dt>
                <dd>{formData.description}</dd>
              </div>
            </dl>
          </section>

          {/* Explain the role of AI in reviewing inquiries */}
          <div className="intake-ai-notice">
            <span
              className="intake-notice-icon"
              aria-hidden="true"
            >
              i
            </span>

            <div>
              <h3>How your information is used</h3>

              <p>
                Your information is used to review your inquiry
                and support follow-up communication.
              </p>

              <p>
                Relevant inquiry details are processed using
                Anthropic's AI service to assist with summarization
                and prioritization. All recommendations are subject
                to human review.
              </p>
            </div>
          </div>

          {/* Display submission errors without clearing the form */}
          {submissionStatus && (
            <p
              className="intake-submission-status error"
              role="alert"
            >
              {submissionStatus}
            </p>
          )}

          {/* Display feedback while the inquiry is being submitted */}
          {isSubmitting && (
            <div
              className="intake-loading-notice"
              role="status"
            >
              <span
                className="intake-loading-spinner"
                aria-hidden="true"
              />

              <p>
                Submitting your inquiry. Please wait
                until the process is complete.
              </p>
            </div>
          )}

          {/* Display review navigation and submission controls */}
          <div className="intake-form-actions">
            <button
              type="button"
              className="intake-button intake-button-secondary"
              onClick={() => setStep(2)}
              disabled={isSubmitting}
            >
              <span aria-hidden="true">←</span>
              Back
            </button>

            <button
              type="button"
              className="intake-button intake-button-primary"
              onClick={handleSubmit}
              disabled={isSubmitting || isSubmitted}
            >
              {isSubmitting
                ? "Submitting..."
                : "Submit inquiry"}

              {!isSubmitting && (
                <span aria-hidden="true">→</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default IntakeForm;