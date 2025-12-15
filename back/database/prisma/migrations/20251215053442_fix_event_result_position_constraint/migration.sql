/*
  Warnings:

  - A unique constraint covering the columns `[eventId,userId]` on the table `EventResult` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `EventResult_eventId_position_key` ON `eventresult`;

-- AlterTable
ALTER TABLE `eventresult` MODIFY `position` INTEGER NULL;

-- CreateIndex
CREATE INDEX `EventResult_eventId_position_idx` ON `EventResult`(`eventId`, `position`);

-- CreateIndex
CREATE UNIQUE INDEX `EventResult_eventId_userId_key` ON `EventResult`(`eventId`, `userId`);
