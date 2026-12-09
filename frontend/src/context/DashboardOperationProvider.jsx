import { useRef, useState } from "react";
import DashboardOperationContext from "./DashboardOperationContext";

// Manage shared operation state across the dashboard
function DashboardOperationProvider({ children }) {
    const [activeOperation, setActiveOperation] = useState(null);

    const operationRef = useRef(null);

    // Acquire the operation lock before starting a request
    function startOperation(type, message) {
        if (operationRef.current) {
            return null;
        }

        const operation = {
            id: crypto.randomUUID(),
            type,
            message,
        };

        operationRef.current = operation;
        setActiveOperation(operation);

        return operation.id;
    }

    // Release the lock after the matching request completes
    function finishOperation(operationId) {
        if (
            !operationId ||
            operationRef.current?.id !== operationId
        ) {
            return;
        }

        operationRef.current = null;
        setActiveOperation(null);
    }

    // Provide shared operation state and controls
    const value = {
        activeOperation,
        isOperationActive: activeOperation !== null,
        startOperation,
        finishOperation,
    };

    return (
        <DashboardOperationContext.Provider value={value}>
            {children}
        </DashboardOperationContext.Provider>
    );
}

export default DashboardOperationProvider;