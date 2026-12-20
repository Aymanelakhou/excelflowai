const fs = require("fs/promises");
const path = require("path");

const prisma = require("../config/database");
const { readExcelFile } = require("../services/excel.service");
const { readCSVFile } = require("../services/csv.service");

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
const MAX_PREVIEW_ROWS = 200;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".xlsx", ".csv"]);

const getSafeFilePath = (filePath) => {
  const absolutePath = path.resolve(filePath);

  if (
    absolutePath === UPLOADS_DIR ||
    !absolutePath.startsWith(UPLOADS_DIR + path.sep)
  ) {
    throw new Error("Invalid file storage path");
  }

  return absolutePath;
};

const getOwnedFile = async (fileId, userId) => {
  return prisma.file.findFirst({
    where: {
      id: fileId,
      userId,
    },
  });
};

const validateStoredFile = async (file) => {
  const extension = path.extname(file.originalName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("Unsupported file format");
  }

  if (Number(file.size) > MAX_FILE_SIZE) {
    throw new Error("File exceeds the 10 MB limit");
  }

  const absolutePath = getSafeFilePath(file.path);
  const stat = await fs.stat(absolutePath);

  if (!stat.isFile()) {
    throw new Error("Stored file is not valid");
  }

  if (stat.size !== Number(file.size)) {
    throw new Error("File size mismatch");
  }

  return absolutePath;
};

// Upload a file and save its metadata
const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  try {
    const savedFile = await prisma.file.create({
      data: {
        userId: req.user.userId,
        originalName: req.file.originalname,
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        size: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "File uploaded and saved successfully",
      file: {
        ...savedFile,
        size: Number(savedFile.size),
      },
    });
  } catch (error) {
    console.error("File database error:", error);

    try {
      await fs.unlink(req.file.path);
    } catch (cleanupError) {
      console.error("Uploaded file cleanup failed:", cleanupError);
    }

    return res.status(500).json({
      success: false,
      message: "File registration failed",
    });
  }
};

// Get files belonging to the authenticated user
const getMyFiles = async (req, res) => {
  try {
    const files = await prisma.file.findMany({
      where: {
        userId: req.user.userId,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        size: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: files.length,
      files: files.map((file) => ({
        ...file,
        size: Number(file.size),
      })),
    });
  } catch (error) {
    console.error("Fetch files error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve files",
    });
  }
};

// Preview a saved Excel or CSV file
const previewMyFile = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const fileId = Number(req.params.id);

    if (!Number.isSafeInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid file ID",
      });
    }

    const file = await getOwnedFile(fileId, userId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const absolutePath = await validateStoredFile(file);
    const extension = path.extname(file.originalName).toLowerCase();

    let preview;

    if (extension === ".xlsx") {
      const workbook = await readExcelFile(absolutePath);

      preview = {
        fileType: "xlsx",
        sheetCount: workbook.sheets.length,
        sheets: workbook.sheets.map((sheet) => ({
          name: sheet.name,
          rowCount: sheet.rowCount ?? sheet.rows.length,
          columnCount: sheet.columnCount ?? sheet.columns.length,
          columns: sheet.columns,
          rows: sheet.rows.slice(0, MAX_PREVIEW_ROWS),
          previewRowCount: Math.min(
            sheet.rows.length,
            MAX_PREVIEW_ROWS
          ),
          headerRow: sheet.headerRow ?? null,
        })),
      };
    } else {
      const dataset = await readCSVFile(absolutePath);

      preview = {
        fileType: "csv",
        sheetCount: 1,
        sheets: [
          {
            name: file.originalName,
            rowCount: dataset.rowCount,
            columnCount: dataset.columns.length,
            columns: dataset.columns,
            rows: dataset.rows.slice(0, MAX_PREVIEW_ROWS),
            previewRowCount: Math.min(
              dataset.rows.length,
              MAX_PREVIEW_ROWS
            ),
          },
        ],
      };
    }

    return res.status(200).json({
      success: true,
      file: {
        id: file.id,
        originalName: file.originalName,
        mimeType: file.mimeType,
        size: Number(file.size),
        createdAt: file.createdAt,
      },
      preview,
    });
  } catch (error) {
    console.error("File preview error:", error);

    const clientErrors = [
      "Invalid file storage path",
      "Unsupported file format",
      "File exceeds the 10 MB limit",
      "Stored file is not valid",
      "File size mismatch",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Stored file no longer exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to preview this file",
    });
  }
};

// Delete one file
const deleteMyFile = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const fileId = Number(req.params.id);

    if (!Number.isSafeInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid file ID",
      });
    }

    const file = await getOwnedFile(fileId, userId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const absolutePath = getSafeFilePath(file.path);

    try {
      await fs.unlink(absolutePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    await prisma.file.delete({
      where: {
        id: file.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "File deleted successfully",
      deletedFileId: file.id,
    });
  } catch (error) {
    console.error("Delete file error:", error);

    if (error.message === "Invalid file storage path") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete file",
    });
  }
};

// Delete multiple files
const deleteMyFiles = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { fileIds } = req.body;

    if (
      !Array.isArray(fileIds) ||
      fileIds.length === 0 ||
      fileIds.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide between 1 and 50 file IDs",
      });
    }

    const validIds = fileIds.every(
      (id) => Number.isSafeInteger(id) && id > 0
    );

    if (!validIds || new Set(fileIds).size !== fileIds.length) {
      return res.status(400).json({
        success: false,
        message: "File IDs must be unique positive integers",
      });
    }

    const files = await prisma.file.findMany({
      where: {
        id: { in: fileIds },
        userId,
      },
    });

    if (files.length !== fileIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more files were not found",
      });
    }

    const safePaths = files.map((file) =>
      getSafeFilePath(file.path)
    );

    for (const filePath of safePaths) {
      try {
        await fs.unlink(filePath);
      } catch (error) {
        if (error.code !== "ENOENT") {
          throw error;
        }
      }
    }

    await prisma.file.deleteMany({
      where: {
        id: { in: fileIds },
        userId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Files deleted successfully",
      deletedCount: files.length,
      deletedFileIds: fileIds,
    });
  } catch (error) {
    console.error("Bulk delete error:", error);

    if (error.message === "Invalid file storage path") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete selected files",
    });
  }
};

module.exports = {
  uploadFile,
  getMyFiles,
  previewMyFile,
  deleteMyFile,
  deleteMyFiles,
};
