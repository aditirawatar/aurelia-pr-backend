-- RenameIndex
ALTER INDEX "public"."MonitoringAlert_keyword_idx" RENAME TO "monitoring_alert_keyword_idx";

-- RenameIndex
ALTER INDEX "public"."MonitoringAlert_last_alert_idx" RENAME TO "monitoring_alert_last_alert_idx";

-- RenameIndex
ALTER INDEX "public"."MonitoringAlert_platform_keyword_idx" RENAME TO "monitoring_alert_platform_keyword_idx";

-- RenameIndex
ALTER INDEX "public"."MonitoringAlert_userId_idx" RENAME TO "monitoring_alert_user_id_idx";

-- RenameIndex
ALTER INDEX "public"."PressRelease_generated_at_idx" RENAME TO "press_release_generated_at_idx";

-- RenameIndex
ALTER INDEX "public"."PressRelease_status_idx" RENAME TO "press_release_status_idx";

-- RenameIndex
ALTER INDEX "public"."PressRelease_userId_idx" RENAME TO "press_release_user_id_idx";

-- RenameIndex
ALTER INDEX "public"."User_created_at_idx" RENAME TO "user_created_at_idx";

-- RenameIndex
ALTER INDEX "public"."User_email_idx" RENAME TO "user_email_idx";

-- RenameIndex
ALTER INDEX "public"."User_subscription_tier_idx" RENAME TO "user_subscription_tier_idx";
