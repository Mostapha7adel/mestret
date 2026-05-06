-- AlterTable
ALTER TABLE "Restaurant"
ADD COLUMN "openingTime" TEXT,
ADD COLUMN "closingTime" TEXT;

-- AlterTable
ALTER TABLE "MenuItem"
ADD COLUMN "rating" DOUBLE PRECISION NOT NULL DEFAULT 0;
