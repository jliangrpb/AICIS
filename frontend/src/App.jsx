import { Routes, Route, Navigate } from "react-router-dom";

import IntakePage from "./pages/IntakePage";
import DashboardLayout from "./components/dashboard/DashboardLayout";

import DashboardOverview from "./pages/DashboardOverview";
import DashboardSubmissions from "./pages/DashboardSubmissions";
import DashboardCommunications from "./pages/DashboardCommunications";

// Define application routes for the client and Practice Lead interfaces
function App() {
  return (
    <Routes>
      {/* Client intake interface */}
      <Route path="/" element={<IntakePage />} />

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
