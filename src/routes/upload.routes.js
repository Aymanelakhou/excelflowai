const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

const {
  uploadFile,
  getMyFiles,
  previewMyFile,
  deleteMyFile,
  deleteMyFiles,
} = require("../controllers/upload.controller");

const { previewExcel } = require("../controllers/excel.controller");

// All file routes require authentication
router.use(authenticateToken);

// Get authenticated user's files
router.get("/", getMyFiles);

// Delete multiple files
router.delete("/", deleteMyFiles);

// Preview a saved file
router.get("/:id/preview", previewMyFile);

// Delete one saved file
router.delete("/:id", deleteMyFile);

// Upload a file
router.post(
  "/upload",
  upload.single("file"),
  uploadFile
);

// Upload and preview a new Excel file
router.post(
  "/preview",
  upload.single("file"),
  previewExcel
);

module.exports = router;
