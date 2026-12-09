import { Link } from "react-router-dom";

// Display the Practice Lead dashboard header
function DashboardHeader() {
    return (
        <header className="dashboard-header">
            <div className="dashboard-brand">
                <div className="dashboard-brand-logo">A</div>

                <div>
                    <h1>AICIS</h1>
                    <p>Deltamine Practice Workspace</p>
                </div>
            </div>

            <div className="dashboard-header-actions">
                <Link to="/" className="dashboard-intake-link">
                    Client Intake Form
                </Link>

                <div className="dashboard-user">
                    <div className="dashboard-user-avatar">PL</div>

                    <div>
                        <strong>Practice Lead</strong>
                        <span>Deltamine</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default DashboardHeader;