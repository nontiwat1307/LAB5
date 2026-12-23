-- AlterTable
ALTER TABLE `menus` ADD COLUMN `sku` VARCHAR(20) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `menus_sku_key` ON `menus`(`sku`);
