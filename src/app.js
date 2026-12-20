
const express = require("express");
const cors = require("cors");

// Routes
const aiAssistantRoutes = require("./routes/ai-assistant.routes");
const authRoutes = require("./routes/auth.routes");
const uploadRoutes = require("./routes/upload.routes");
const templatesRoutes = require("./routes/templates.routes");
const dataAnalysisRoutes = require("./routes/data-analysis.routes");

// Middleware
const errorHandler = require("./middleware/error.middleware");

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/ai-assistant", aiAssistantRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/files", uploadRoutes);
app.use("/api/templates", templatesRoutes);
app.use("/api/data-analysis", dataAnalysisRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ExcelFlow AI API is running",
  });
});

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
