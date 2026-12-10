import { Link } from "react-router-dom";
import useDashboardOperation from "../../context/useDashboardOperation";
import deltamineLogo from "../../assets/deltamine-logo.png";

// Display the Practice Lead dashboard header
function DashboardHeader() {
    // Access shared dashboard operation state
    const { isOperationActive } = useDashboardOperation();
    return (
        <header className="dashboard-header">
            {/* Display Deltamine branding and workspace identity */}
            <div className="dashboard-brand">
                <img
                    src={deltamineLogo}
                    alt="Deltamine"
                    className="dashboard-brand-logo"
                />

                <div className="dashboard-brand-identity">
                    <span>AICIS</span>
                </div>
            </div>

            <div className="dashboard-header-actions">
                <Link to="/" className="dashboard-intake-link"
                    aria-disabled={isOperationActive}
                    tabIndex={isOperationActive ? -1 : undefined}
                    onClick={(event) => {
                        if (isOperationActive) {
                            event.preventDefault();
                        }
                    }}
                >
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