-- CreateTable
CREATE TABLE "RestaurantReview" (
    "id" SERIAL NOT NULL,
    "restaurantId" INTEGER NOT NULL,
    "publicUserId" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "RestaurantReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RestaurantReview_restaurantId_publicUserId_key" ON "RestaurantReview"("restaurantId", "publicUserId");

-- CreateIndex
CREATE INDEX "RestaurantReview_restaurantId_createdAt_deletedAt_idx" ON "RestaurantReview"("restaurantId", "createdAt", "deletedAt");

-- CreateIndex
CREATE INDEX "RestaurantReview_publicUserId_createdAt_deletedAt_idx" ON "RestaurantReview"("publicUserId", "createdAt", "deletedAt");

-- AddForeignKey
ALTER TABLE "RestaurantReview" ADD CONSTRAINT "RestaurantReview_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantReview" ADD CONSTRAINT "RestaurantReview_publicUserId_fkey" FOREIGN KEY ("publicUserId") REFERENCES "PublicUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
