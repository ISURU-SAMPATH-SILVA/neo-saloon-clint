/*
  Warnings:

  - You are about to drop the column `deliveryStatus` on the `Cart` table. All the data in the column will be lost.
  - You are about to drop the column `lastUoDate` on the `Cart` table. All the data in the column will be lost.
  - You are about to drop the column `placedByUserId` on the `Cart` table. All the data in the column will be lost.
  - You are about to drop the column `emaile` on the `EmailOTP` table. All the data in the column will be lost.
  - The `status` column on the `Leave` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `cartItem` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `lastUpdated` to the `Cart` table without a default value. This is not possible if the table is not empty.
  - Made the column `userId` on table `Cart` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `email` to the `EmailOTP` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LeaveStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- DropForeignKey
ALTER TABLE "Cart" DROP CONSTRAINT "Cart_placedByUserId_fkey";

-- DropForeignKey
ALTER TABLE "Cart" DROP CONSTRAINT "Cart_userId_fkey";

-- DropForeignKey
ALTER TABLE "EmailOTP" DROP CONSTRAINT "EmailOTP_userId_fkey";

-- DropForeignKey
ALTER TABLE "Leave" DROP CONSTRAINT "Leave_userId_fkey";

-- DropForeignKey
ALTER TABLE "cartItem" DROP CONSTRAINT "cartItem_cartId_fkey";

-- DropIndex
DROP INDEX "Order_placedByUserId_key";

-- AlterTable
ALTER TABLE "Cart" DROP COLUMN "deliveryStatus",
DROP COLUMN "lastUoDate",
DROP COLUMN "placedByUserId",
ADD COLUMN     "lastUpdated" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "EmailOTP" DROP COLUMN "emaile",
ADD COLUMN     "email" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Holiday" ALTER COLUMN "date" SET DATA TYPE DATE;

-- AlterTable
ALTER TABLE "Leave" DROP COLUMN "status",
ADD COLUMN     "status" "LeaveStatus" NOT NULL DEFAULT 'PENDING';

-- DropTable
DROP TABLE "cartItem";

-- DropEnum
DROP TYPE "LaveStatus";

-- DropEnum
DROP TYPE "cartDeliveryStatus";

-- CreateTable
CREATE TABLE "CartItem" (
    "id" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "compareAt" DECIMAL(10,2),
    "quantity" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_cartId_productId_key" ON "CartItem"("cartId", "productId");

-- AddForeignKey
ALTER TABLE "Leave" ADD CONSTRAINT "Leave_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailOTP" ADD CONSTRAINT "EmailOTP_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
