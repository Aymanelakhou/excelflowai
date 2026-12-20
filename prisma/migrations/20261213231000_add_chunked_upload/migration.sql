CREATE TABLE `UploadSession` (
    `id` CHAR(36) NOT NULL,
    `userId` INTEGER NOT NULL,
    `originalName` VARCHAR(191) NOT NULL,
    `mimeType` VARCHAR(191) NOT NULL,
    `totalSize` BIGINT NOT NULL,
    `chunkSize` INTEGER NOT NULL,
    `totalChunks` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `UploadSession_userId_status_idx` (`userId`, `status`),
    INDEX `UploadSession_expiresAt_idx` (`expiresAt`),

    PRIMARY KEY (`id`),

    CONSTRAINT `UploadSession_userId_fkey`
        FOREIGN KEY (`userId`)
        REFERENCES `user` (`id`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


CREATE TABLE `UploadChunk` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `uploadId` CHAR(36) NOT NULL,
    `chunkIndex` INTEGER NOT NULL,
    `size` INTEGER NOT NULL,
    `checksum` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `UploadChunk_uploadId_chunkIndex_key`
        (`uploadId`, `chunkIndex`),

    PRIMARY KEY (`id`),

    CONSTRAINT `UploadChunk_uploadId_fkey`
        FOREIGN KEY (`uploadId`)
        REFERENCES `UploadSession` (`id`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
