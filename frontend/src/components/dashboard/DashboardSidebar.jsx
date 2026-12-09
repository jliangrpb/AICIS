import { NavLink } from "react-router-dom";

// Display navigation links for the Practice Lead workspace
function DashboardSidebar() {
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
                >
                    Overview
                </NavLink>

                <NavLink
                    to="/dashboard/submissions"
                    className={({ isActive }) =>
                        `dashboard-nav-link ${isActive ? "active" : ""}`
                    }
                >
                    Intake Requests
                </NavLink>

                <NavLink
                    to="/dashboard/communications"
                    className={({ isActive }) =>
                        `dashboard-nav-link ${isActive ? "active" : ""}`
                    }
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