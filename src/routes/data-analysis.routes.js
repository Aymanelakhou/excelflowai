
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");

const {
  analyzeUserFiles,
} = require("../controllers/data-analysis.controller");

// Analyze uploaded files belonging to the authenticated user
router.post(
  "/",
  authenticateToken,
  analyzeUserFiles
);

module.exports = router;
