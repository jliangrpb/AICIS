import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import DashboardOperationProvider from "./context/DashboardOperationProvider";

import "./index.css";
import App from "./App.jsx";

// Initialize the React application and browser routing
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <DashboardOperationProvider>
        <App />
      </DashboardOperationProvider>
    </BrowserRouter>
  </StrictMode>
);