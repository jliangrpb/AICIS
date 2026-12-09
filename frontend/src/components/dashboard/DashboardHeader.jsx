import { Link } from "react-router-dom";
import useDashboardOperation from "../../context/useDashboardOperation";

// Display the Practice Lead dashboard header
function DashboardHeader() {
    // Access shared dashboard operation state
    const { isOperationActive } = useDashboardOperation();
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