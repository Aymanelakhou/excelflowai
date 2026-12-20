
const crypto = require("crypto");
const path = require("path");
const prisma = require("../config/database");

const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024; // 2 GiB
const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MiB
const SESSION_TTL_HOURS = 24;

const ALLOWED_TYPES = {
  ".csv": [
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/plain",
  ],
  ".xlsx": [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
};

async function createUploadSession(userId, file) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid user ID");
  }

  if (!file || typeof file.originalName !== "string") {
    throw new Error("Invalid file information");
  }

  const originalName = path.basename(file.originalName.trim());
  const extension = path.extname(originalName).toLowerCase();
  const mimeType = file.mimeType;
  const totalSize = Number(file.totalSize);

  if (!originalName || originalName.length > 191) {
    throw new Error("Invalid file name");
  }

  if (!Number.isSafeInteger(totalSize) ||
      totalSize <= 0 ||
      totalSize > MAX_FILE_SIZE) {
    throw new Error("File size must be between 1 byte and 2 GiB");
  }

  const validMimeTypes = ALLOWED_TYPES[extension];

  if (!validMimeTypes || !validMimeTypes.includes(mimeType)) {
    throw new Error("Unsupported file type");
  }

  const totalChunks = Math.ceil(totalSize / CHUNK_SIZE);

  const expiresAt = new Date(
    Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000
  );

  const session = await prisma.uploadSession.create({
    data: {
      id: crypto.randomUUID(),
      userId,
      originalName,
      mimeType,
      totalSize: BigInt(totalSize),
      chunkSize: CHUNK_SIZE,
      totalChunks,
      status: "pending",
      expiresAt,
    },
    select: {
      id: true,
      originalName: true,
      totalSize: true,
      chunkSize: true,
      totalChunks: true,
      status: true,
      expiresAt: true,
      createdAt: true,
    },
  });

  return {
    ...session,
    totalSize: Number(session.totalSize),
  };
}

async function getUploadSession(userId, uploadId) {
  const session = await prisma.uploadSession.findFirst({
    where: {
      id: uploadId,
      userId,
    },
    include: {
      chunks: {
        select: {
          chunkIndex: true,
          size: true,
          checksum: true,
        },
        orderBy: {
          chunkIndex: "asc",
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  return {
    ...session,
    totalSize: Number(session.totalSize),
  };
}

module.exports = {
  MAX_FILE_SIZE,
  CHUNK_SIZE,
  createUploadSession,
  getUploadSession,
};

