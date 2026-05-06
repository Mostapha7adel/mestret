-- AlterTable
ALTER TABLE "SiteContent"
ADD COLUMN "heroImageUrl" TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1524661135-423995f22d0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwzfHx3ZWIlMjBtYXB8ZW58MXx8fHwxNzc3MjE4NzgzfDA&ixlib=rb-4.1.0&q=80&w=1080',
ADD COLUMN "heroCardImageUrl" TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1557301276-18c1bc4b70be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
ADD COLUMN "featuresTitle" TEXT NOT NULL DEFAULT 'كل ما تحتاجه',
ADD COLUMN "featuresHighlight" TEXT NOT NULL DEFAULT 'في منصة واحدة',
ADD COLUMN "featuresSubtitle" TEXT NOT NULL DEFAULT 'صممنا منصتنا لتكون دليلك الشامل، من اكتشاف المكان وحتى الوصول إليه وتصفح قائمة الطعام.';

-- CreateTable
CREATE TABLE "SiteFeature" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "iconKey" TEXT NOT NULL,
    "isReverse" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SiteFeature_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteFeature_sortOrder_isActive_deletedAt_idx" ON "SiteFeature"("sortOrder", "isActive", "deletedAt");

