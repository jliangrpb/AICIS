import IntakeForm from "../components/IntakeForm";
import "../styles/Intake.css";

// Render the client-facing intake page
function IntakePage() {
    return (
        <div className="intake-page">
            {/* Display Deltamine branding */}
            <header className="intake-header">
                <div className="intake-header-content">
                    <div className="intake-brand">
                        <div
                            className="intake-brand-mark"
                            aria-hidden="true"
                        >
                            D
                        </div>

                        <div>
                            <p className="intake-brand-name">
                                Deltamine
                            </p>

                            <p className="intake-brand-description">
                                Client Engagement
                            </p>
                        </div>
                    </div>

                    <span className="intake-header-label">
                        Client Intake
                    </span>
                </div>
            </header>

            {/* Display the intake introduction and form */}
            <main className="intake-main">
                <section className="intake-introduction">
                    <p className="intake-eyebrow">
                        Start a conversation
                    </p>

                    <h1>Let's discuss your project.</h1>

                    <p className="intake-introduction-description">
                        Tell us about your organization and what
                        you're looking to achieve. Our practice
                        team will review your inquiry and determine
                        the appropriate next steps.
                    </p>
                </section>

                <IntakeForm />

                {/* Communicate the role of AI in the intake process */}
                <p className="intake-trust-note">
                    <svg
                        className="intake-trust-icon"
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
                        AI-assisted intake. Human-led decisions.
                    </span>
                </p>
            </main>

            {/* Display the application footer */}
            <footer className="intake-footer">
                <p>
                    Deltamine · AI-Enabled Client Intake System
                </p>
            </footer>
        </div>
    );
}

export default IntakePage;