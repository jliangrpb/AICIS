import { Outlet } from "react-router-dom";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";
import useDashboardOperation from "../../context/useDashboardOperation";
import "../../styles/Dashboard.css";

// Provide a shared layout for all dashboard pages
function DashboardLayout() {
    // Retrieve the current dashboard operation
    const { activeOperation } = useDashboardOperation();

    return (
        <div className="dashboard">
            <DashboardHeader />

            {/* Display the current dashboard operation */}
            {activeOperation && (
                <div
                    className="dashboard-operation-banner"
                    role="status"
                    aria-live="polite"
                >
                    <span
                        className="dashboard-operation-spinner"
                        aria-hidden="true"
                    />

                    <div className="dashboard-operation-content">
                        <strong>{activeOperation.message}</strong>

                        <p>
                            Please wait until the current operation
                            is complete before navigating away.
                        </p>
                    </div>
                </div>
            )}

            <div className="dashboard-body">
                <DashboardSidebar />

                <main className="dashboard-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;