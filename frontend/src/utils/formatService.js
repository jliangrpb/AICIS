// Formats stored service values for consistent display
export function formatService(service) {
    return service === "Other"
        ? "Other / Not Sure"
        : service;
}