import { useContext } from "react";
import DashboardOperationContext from "./DashboardOperationContext";

// Access the shared dashboard operation state
function useDashboardOperation() {
    const context = useContext(DashboardOperationContext);

    if (!context) {
        throw new Error(
            "useDashboardOperation must be used within DashboardOperationProvider."
        );
    }

    return context;
}

export default useDashboardOperation;