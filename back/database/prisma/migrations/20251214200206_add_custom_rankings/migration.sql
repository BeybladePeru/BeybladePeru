-- CreateTable
CREATE TABLE `CustomRanking` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `CustomRanking_slug_key`(`slug`),
    INDEX `CustomRanking_isPublished_idx`(`isPublished`),
    INDEX `CustomRanking_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RankingParticipant` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `rankingId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,
    `points` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `RankingParticipant_rankingId_idx`(`rankingId`),
    INDEX `RankingParticipant_userId_idx`(`userId`),
    UNIQUE INDEX `RankingParticipant_rankingId_userId_key`(`rankingId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RankingParticipant` ADD CONSTRAINT `RankingParticipant_rankingId_fkey` FOREIGN KEY (`rankingId`) REFERENCES `CustomRanking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RankingParticipant` ADD CONSTRAINT `RankingParticipant_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
