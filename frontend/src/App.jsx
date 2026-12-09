import { Routes, Route, Navigate } from "react-router-dom";

import IntakeForm from "./components/IntakeForm";
import DashboardLayout from "./components/dashboard/DashboardLayout";

import DashboardOverview from "./pages/DashboardOverview";
import DashboardSubmissions from "./pages/DashboardSubmissions";
import DashboardCommunications from "./pages/DashboardCommunications";

import "./App.css";

// Define application routes for the client and Practice Lead interfaces
function App() {
  return (
    <Routes>
      {/* Client intake interface */}
      <Route
        path="/"
        element={
          <main className="intake-page">
            <h1>AICIS</h1>
            <p>Deltamine AI-Enabled Client Intake System</p>

            <IntakeForm />
          </main>
        }
      />

      {/* Practice Lead dashboard */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardOverview />} />

        <Route
          path="submissions"
          element={<DashboardSubmissions />}
        />

        <Route
          path="communications"
          element={<DashboardCommunications />}
        />
      </Route>

      {/* Redirect unrecognized routes to the intake form */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
