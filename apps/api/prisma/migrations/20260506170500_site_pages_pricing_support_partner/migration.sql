-- CreateEnum
CREATE TYPE "SupportTicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PartnerApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "SiteContent"
ADD COLUMN "aboutCtaText" TEXT NOT NULL DEFAULT 'ابدأ الاستكشاف الآن',
ADD COLUMN "aboutHeroImageUrl" TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
ADD COLUMN "aboutStoryBody" TEXT NOT NULL DEFAULT 'نطور المنصة بشكل مستمر لتقديم تجربة اكتشاف مريحة وسريعة للعملاء والشركاء.',
ADD COLUMN "aboutStoryTitle" TEXT NOT NULL DEFAULT 'قصتنا',
ADD COLUMN "aboutSubtitle" TEXT NOT NULL DEFAULT 'نحن منصة تربط العملاء بأفضل المطاعم والكافيهات.',
ADD COLUMN "aboutTitle" TEXT NOT NULL DEFAULT 'من نحن؟',
ADD COLUMN "facebookUrl" TEXT NOT NULL DEFAULT '#',
ADD COLUMN "footerAddress" TEXT NOT NULL DEFAULT 'القاهرة، مصر',
ADD COLUMN "footerBrandName" TEXT NOT NULL DEFAULT 'mstret',
ADD COLUMN "footerDescription" TEXT NOT NULL DEFAULT 'منصتك المفضلة لاكتشاف أفضل العروض والمطاعم في مدينتك',
ADD COLUMN "footerEmail" TEXT NOT NULL DEFAULT 'info@mstret.com',
ADD COLUMN "footerPhone" TEXT NOT NULL DEFAULT '+20 123 456 7890',
ADD COLUMN "instagramUrl" TEXT NOT NULL DEFAULT '#',
ADD COLUMN "partnerJoinSubtitle" TEXT NOT NULL DEFAULT 'أنشئ حساب شريك وابدأ الاشتراك في الباقات.',
ADD COLUMN "partnerJoinTitle" TEXT NOT NULL DEFAULT 'انضم كشريك',
ADD COLUMN "pricingSubtitle" TEXT NOT NULL DEFAULT 'اختر الباقة المناسبة لمطعمك أو كافيهك.',
ADD COLUMN "pricingTitle" TEXT NOT NULL DEFAULT 'باقات الاشتراك',
ADD COLUMN "supportSubtitle" TEXT NOT NULL DEFAULT 'تواصل معنا للمساعدة أو الاستفسار.',
ADD COLUMN "supportTitle" TEXT NOT NULL DEFAULT 'الدعم الفني',
ADD COLUMN "tiktokUrl" TEXT NOT NULL DEFAULT '#',
ADD COLUMN "twitterUrl" TEXT NOT NULL DEFAULT '#';

-- CreateTable
CREATE TABLE "SitePricingPlan" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "subtitle" TEXT,
    "priceSar" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "billingCycle" TEXT NOT NULL DEFAULT 'MONTHLY',
    "features" TEXT[],
    "ctaText" TEXT NOT NULL DEFAULT 'اشترك الآن',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "SitePricingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" SERIAL NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "SupportTicketStatus" NOT NULL DEFAULT 'OPEN',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),
    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartnerApplication" (
    "id" SERIAL NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "businessType" "BusinessType" NOT NULL DEFAULT 'RESTAURANT',
    "city" TEXT,
    "address" TEXT,
    "planId" INTEGER,
    "status" "PartnerApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "userId" INTEGER,
    "restaurantId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    CONSTRAINT "PartnerApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SitePricingPlan_sortOrder_isActive_deletedAt_idx" ON "SitePricingPlan"("sortOrder", "isActive", "deletedAt");

-- CreateIndex
CREATE INDEX "SupportTicket_status_createdAt_idx" ON "SupportTicket"("status", "createdAt");

-- CreateIndex
CREATE INDEX "PartnerApplication_status_createdAt_idx" ON "PartnerApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "PartnerApplication_email_idx" ON "PartnerApplication"("email");

-- AddForeignKey
ALTER TABLE "PartnerApplication"
ADD CONSTRAINT "PartnerApplication_planId_fkey"
FOREIGN KEY ("planId") REFERENCES "SitePricingPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerApplication"
ADD CONSTRAINT "PartnerApplication_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerApplication"
ADD CONSTRAINT "PartnerApplication_restaurantId_fkey"
FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
