/*
  Warnings:

  - The values [X_STANDARD,KIDS,OPEN] on the enum `Event_category` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `event` MODIFY `category` ENUM('STANDARD', 'NO_META', 'TEAMS', 'FULL_ATTACK') NOT NULL;
