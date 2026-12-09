import { NavLink } from "react-router-dom";
import useDashboardOperation from "../../context/useDashboardOperation";

// Display navigation links for the Practice Lead workspace
function DashboardSidebar() {
    // Access shared dashboard operation state
    const { isOperationActive } = useDashboardOperation();

    // Prevent sidebar navigation during active operations
    function handleNavigation(event) {
        if (isOperationActive) {
            event.preventDefault();
        }
    }
    return (
        <aside className="dashboard-sidebar">
            <p className="dashboard-sidebar-label">WORKSPACE</p>

            <nav className="dashboard-navigation">
                <NavLink
                    to="/dashboard"
                    end
                    className={({ isActive }) =>
                        `dashboard-nav-link ${isActive ? "active" : ""}`
                    }
                    aria-disabled={isOperationActive}
                    tabIndex={isOperationActive ? -1 : undefined}
                    onClick={handleNavigation}
                >
                    Overview
                </NavLink>

                <NavLink
                    to="/dashboard/submissions"
                    className={({ isActive }) =>
                        `dashboard-nav-link ${isActive ? "active" : ""}`
                    }
                    aria-disabled={isOperationActive}
                    tabIndex={isOperationActive ? -1 : undefined}
                    onClick={handleNavigation}
                >
                    Intake Requests
                </NavLink>

                <NavLink
                    to="/dashboard/communications"
                    className={({ isActive }) =>
                        `dashboard-nav-link ${isActive ? "active" : ""}`
                    }
                    aria-disabled={isOperationActive}
                    tabIndex={isOperationActive ? -1 : undefined}
                    onClick={handleNavigation}
                >
                    Communications
                </NavLink>
            </nav>

            <div className="dashboard-sidebar-footer">
                <strong>AICIS</strong>
                <span>Development Workspace</span>
            </div>
        </aside>
    );
}

export default DashboardSidebar;