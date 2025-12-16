-- AlterTable
ALTER TABLE `news` MODIFY `title` VARCHAR(191) NULL,
    MODIFY `content` TEXT NULL,
    MODIFY `published` BOOLEAN NOT NULL DEFAULT true;
