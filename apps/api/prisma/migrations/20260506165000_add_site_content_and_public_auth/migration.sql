-- CreateEnum
CREATE TYPE "PublicUserStatus" AS ENUM ('ACTIVE', 'BLOCKED');

-- CreateTable
CREATE TABLE "PublicUser" (
    "id" SERIAL NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "phone" TEXT,
    "avatarUrl" TEXT,
    "location" TEXT,
    "bio" TEXT,
    "status" "PublicUserStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PublicUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublicRefreshToken" (
    "id" SERIAL NOT NULL,
    "publicUserId" INTEGER NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PublicRefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContent" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "heroTitle" TEXT NOT NULL DEFAULT 'دليلك الأمثل لـ',
    "heroHighlight" TEXT NOT NULL DEFAULT 'المطاعم والكافيهات',
    "heroDescription" TEXT NOT NULL DEFAULT 'اكتشف أفضل الأماكن حولك، احصل على اتجاهات دقيقة وتصفح قوائم الطعام عبر منصتنا المباشرة، واستمتع بعروض حصرية لا تفوت.',
    "heroPrimaryCtaText" TEXT NOT NULL DEFAULT 'تصفح المطاعم',
    "heroSecondaryCtaText" TEXT NOT NULL DEFAULT 'عرض الخريطة',
    "partnersTitle" TEXT NOT NULL DEFAULT 'شركاؤنا المميزون',
    "partnersSubtitle" TEXT NOT NULL DEFAULT 'أفضل المطاعم والكافيهات في خدمتك',
    "howItWorksTitle" TEXT NOT NULL DEFAULT 'كيف تعمل المنصة؟',
    "howItWorksSubtitle" TEXT NOT NULL DEFAULT 'أربع خطوات بسيطة للحصول على أفضل العروض',
    "howItWorksCtaText" TEXT NOT NULL DEFAULT 'ابدأ الآن',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SitePartner" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "offerText" TEXT NOT NULL,
    "restaurantId" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SitePartner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteHowItWorksStep" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "iconKey" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "SiteHowItWorksStep_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PublicUser_email_key" ON "PublicUser"("email");

-- CreateIndex
CREATE INDEX "PublicRefreshToken_publicUserId_idx" ON "PublicRefreshToken"("publicUserId");

-- CreateIndex
CREATE INDEX "SitePartner_sortOrder_isActive_deletedAt_idx" ON "SitePartner"("sortOrder", "isActive", "deletedAt");

-- CreateIndex
CREATE INDEX "SiteHowItWorksStep_sortOrder_isActive_deletedAt_idx" ON "SiteHowItWorksStep"("sortOrder", "isActive", "deletedAt");

-- AddForeignKey
ALTER TABLE "PublicRefreshToken" ADD CONSTRAINT "PublicRefreshToken_publicUserId_fkey" FOREIGN KEY ("publicUserId") REFERENCES "PublicUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SitePartner" ADD CONSTRAINT "SitePartner_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

