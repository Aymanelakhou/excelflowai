
const path = require("path");
const fs = require("fs/promises");

const prisma = require("../config/database");
const { analyzeFile } = require("../services/dataset.service");

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

const MAX_FILES_PER_REQUEST = 10;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([".xlsx", ".csv"]);

const analyzeUserFiles = async (req, res) => {
  try {
    // 1. Validate authenticated user
    const userId = req.user?.userId;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid user authentication",
      });
    }

    // 2. Validate file IDs
    const { fileIds } = req.body;

    if (!Array.isArray(fileIds) || fileIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one file ID",
      });
    }

    if (fileIds.length > MAX_FILES_PER_REQUEST) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_FILES_PER_REQUEST} files per request`,
      });
    }

    const validIds = fileIds.every(
      (id) => Number.isSafeInteger(id) && id > 0
    );

    if (!validIds) {
      return res.status(400).json({
        success: false,
        message: "File IDs must be positive integers",
      });
    }

    const uniqueIds = [...new Set(fileIds)];

    if (uniqueIds.length !== fileIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate file IDs are not allowed",
      });
    }

    // 3. Retrieve only files owned by the authenticated user
    const files = await prisma.file.findMany({
      where: {
        id: {
          in: uniqueIds,
        },
        userId,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        size: true,
        path: true,
      },
    });

    // Do not reveal whether another user's file exists
    if (files.length !== uniqueIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more files were not found",
      });
    }

    // 4. Analyze each file
    const results = [];

    for (const file of files) {
      const extension = path.extname(file.originalName).toLowerCase();

      if (!ALLOWED_EXTENSIONS.has(extension)) {
        return res.status(400).json({
          success: false,
          message: `Unsupported file format: ${file.originalName}`,
        });
      }

      if (Number(file.size) > MAX_FILE_SIZE) {
        return res.status(400).json({
          success: false,
          message: `File exceeds the 10 MB limit: ${file.originalName}`,
        });
      }

      // Resolve the database path and prevent directory traversal
      const absolutePath = path.resolve(file.path);

      if (
        absolutePath === UPLOADS_DIR ||
        !absolutePath.startsWith(UPLOADS_DIR + path.sep)
      ) {
        console.error("Invalid stored file path:", file.id);

        return res.status(400).json({
          success: false,
          message: "Invalid file storage path",
        });
      }

      // Verify the file exists and is a regular file
      const fileStat = await fs.stat(absolutePath);

      if (!fileStat.isFile()) {
        return res.status(404).json({
          success: false,
          message: `File not found: ${file.originalName}`,
        });
      }

      // Verify the actual file size against the database
      if (fileStat.size !== Number(file.size)) {
        return res.status(400).json({
          success: false,
          message: `File size mismatch: ${file.originalName}`,
        });
      }

      // 5. Run the analysis engine
      const analysis = await analyzeFile(absolutePath);

      results.push({
        fileId: file.id,
        fileName: file.originalName,
        ...analysis,
      });
    }

    // 6. Return analysis results
    return res.status(200).json({
      success: true,
      message: "File analysis completed successfully",
      analyzedFiles: results.length,
      results,
    });

  } catch (error) {
    console.error("Data analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze the requested files",
    });
  }
};

module.exports = {
  analyzeUserFiles,
};
