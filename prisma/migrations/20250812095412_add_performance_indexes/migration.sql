-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "password_hash" TEXT NOT NULL,
    "payment_details" JSONB,
    "subscription_end" TIMESTAMP(3),
    "subscription_start" TIMESTAMP(3),
    "subscription_tier" TEXT DEFAULT 'starter',

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."subscription_features" (
    "id" SERIAL NOT NULL,
    "tier" TEXT NOT NULL,
    "featureName" TEXT NOT NULL,
    "description" TEXT,
    "limits" JSONB,

    CONSTRAINT "subscription_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PressRelease" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "journalist_contacts" JSONB,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 1,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "PressRelease_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."MonitoringAlert" (
    "id" SERIAL NOT NULL,
    "keyword" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "mention_count" INTEGER NOT NULL DEFAULT 0,
    "sentiment_score" DOUBLE PRECISION,
    "last_alert" TIMESTAMP(3),
    "alert_config" JSONB NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "MonitoringAlert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "public"."User"("email");

-- CreateIndex
CREATE INDEX "User_created_at_idx" ON "public"."User"("created_at");

-- CreateIndex
CREATE INDEX "User_subscription_tier_idx" ON "public"."User"("subscription_tier");

-- CreateIndex
CREATE INDEX "subscription_features_tier_idx" ON "public"."subscription_features"("tier");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_features_tier_featureName_key" ON "public"."subscription_features"("tier", "featureName");

-- CreateIndex
CREATE INDEX "PressRelease_userId_idx" ON "public"."PressRelease"("userId");

-- CreateIndex
CREATE INDEX "PressRelease_status_idx" ON "public"."PressRelease"("status");

-- CreateIndex
CREATE INDEX "PressRelease_generated_at_idx" ON "public"."PressRelease"("generated_at");

-- CreateIndex
CREATE INDEX "MonitoringAlert_userId_idx" ON "public"."MonitoringAlert"("userId");

-- CreateIndex
CREATE INDEX "MonitoringAlert_keyword_idx" ON "public"."MonitoringAlert"("keyword");

-- CreateIndex
CREATE INDEX "MonitoringAlert_last_alert_idx" ON "public"."MonitoringAlert"("last_alert");

-- CreateIndex
CREATE INDEX "MonitoringAlert_platform_keyword_idx" ON "public"."MonitoringAlert"("platform", "keyword");

-- AddForeignKey
ALTER TABLE "public"."PressRelease" ADD CONSTRAINT "PressRelease_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."MonitoringAlert" ADD CONSTRAINT "MonitoringAlert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
