-- AlterTable
ALTER TABLE "SiteContent"
ADD COLUMN "footerQuickLinksJson" TEXT NOT NULL DEFAULT '[]',
ADD COLUMN "socialLinksJson" TEXT NOT NULL DEFAULT '[]';
