-- AlterTable
ALTER TABLE "public"."MonitoringAlert" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."PressRelease" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."subscription_features" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "monitoring_alert_is_deleted_idx" ON "public"."MonitoringAlert"("is_deleted");

-- CreateIndex
CREATE INDEX "press_release_is_deleted_idx" ON "public"."PressRelease"("is_deleted");

-- CreateIndex
CREATE INDEX "user_is_deleted_idx" ON "public"."User"("is_deleted");

-- CreateIndex
CREATE INDEX "subscription_features_is_deleted_idx" ON "public"."subscription_features"("is_deleted");
