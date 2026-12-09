import { Outlet } from "react-router-dom";

import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";

import "../../styles/Dashboard.css";

// Provide a shared layout for all dashboard pages
function DashboardLayout() {
    return (
        <div className="dashboard">
            <DashboardHeader />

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