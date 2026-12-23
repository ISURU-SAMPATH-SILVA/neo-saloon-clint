/*
  Warnings:

  - You are about to drop the column `productId` on the `Media` table. All the data in the column will be lost.
  - You are about to drop the column `serviceId` on the `Media` table. All the data in the column will be lost.
  - You are about to drop the column `variantId` on the `Media` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Media" DROP CONSTRAINT "Media_productId_fkey";

-- DropForeignKey
ALTER TABLE "Media" DROP CONSTRAINT "Media_serviceId_fkey";

-- DropForeignKey
ALTER TABLE "Media" DROP CONSTRAINT "Media_variantId_fkey";

-- AlterTable
ALTER TABLE "Media" DROP COLUMN "productId",
DROP COLUMN "serviceId",
DROP COLUMN "variantId";

-- CreateTable
CREATE TABLE "ProductMediaRecode" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,

    CONSTRAINT "ProductMediaRecode_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ProductMediaRecode" ADD CONSTRAINT "ProductMediaRecode_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductMediaRecode" ADD CONSTRAINT "ProductMediaRecode_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
