const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();

const PORT = process.env.PORT || 5000;

const intakeRoutes = require("./routes/intake");
const submissionRoutes = require("./routes/submissions");
const {
    recoverPendingCommunications,
} = require("./services/submissionService");

//Middleware
app.use(cors());
app.use(express.json());

//Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AICIS API is running",
  });
});

//Intake routes
app.use("/api/intake", intakeRoutes);

// Register dashboard submission routes
app.use("/api/submissions", submissionRoutes);

// Recover interrupted communications before starting the server
async function startServer() {
    try {
        const recoveredCount = await recoverPendingCommunications();

        // Report recovered communication attempts
        if (recoveredCount > 0) {
            console.log(
                `Recovered ${recoveredCount} interrupted communication attempt(s).`
            );
        }

        // Start the AICIS backend server
        app.listen(PORT, "127.0.0.1", () => {
            console.log(`AICIS server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to initialize the AICIS server:", error);
        process.exit(1);
    }
}

startServer();