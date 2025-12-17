-- AlterTable
ALTER TABLE `event` ADD COLUMN `customRankingId` INTEGER NULL;

-- CreateIndex
CREATE INDEX `Event_customRankingId_idx` ON `Event`(`customRankingId`);

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_customRankingId_fkey` FOREIGN KEY (`customRankingId`) REFERENCES `CustomRanking`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
