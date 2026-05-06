-- CreateEnum
CREATE TYPE "BusinessType" AS ENUM ('RESTAURANT', 'CAFE', 'DESSERT', 'FASTFOOD');

-- AlterTable
ALTER TABLE "Restaurant"
ADD COLUMN "businessType" "BusinessType" NOT NULL DEFAULT 'RESTAURANT',
ADD COLUMN "priceTier" TEXT DEFAULT '$$',
ADD COLUMN "openingHours" TEXT,
ADD COLUMN "primaryOfferText" TEXT;
