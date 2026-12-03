-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "expiresAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Promotion" ADD COLUMN     "applicableCategoryIds" TEXT[],
ADD COLUMN     "applicableProductIds" TEXT[];
