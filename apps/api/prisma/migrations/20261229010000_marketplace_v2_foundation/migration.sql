-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "NotificationKind" AS ENUM ('QUOTE_RECEIVED');

-- AlterTable
ALTER TABLE "requests" ADD COLUMN     "closed_at" TIMESTAMPTZ(3),
ADD COLUMN     "owner_id" UUID,
ADD COLUMN     "status" "RequestStatus" NOT NULL DEFAULT 'OPEN';

-- AlterTable
ALTER TABLE "quotes" ADD COLUMN     "message" VARCHAR(1500),
ADD COLUMN     "provider_id" UUID;

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "display_name" VARCHAR(120) NOT NULL,
    "password_hash" VARCHAR(255),
    "is_demo" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favorites" (
    "user_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("user_id","request_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "quote_id" UUID NOT NULL,
    "kind" "NotificationKind" NOT NULL DEFAULT 'QUOTE_RECEIVED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMPTZ(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "favorites_user_id_created_at_request_id_idx" ON "favorites"("user_id", "created_at", "request_id");

-- CreateIndex
CREATE INDEX "favorites_request_id_idx" ON "favorites"("request_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_user_id_expires_at_idx" ON "sessions"("user_id", "expires_at");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE INDEX "notifications_recipient_id_read_at_created_at_id_idx" ON "notifications"("recipient_id", "read_at", "created_at", "id");

-- CreateIndex
CREATE INDEX "notifications_quote_id_idx" ON "notifications"("quote_id");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_recipient_id_quote_id_kind_key" ON "notifications"("recipient_id", "quote_id", "kind");

-- CreateIndex
CREATE INDEX "requests_owner_id_created_at_id_idx" ON "requests"("owner_id", "created_at", "id");

-- CreateIndex
CREATE INDEX "requests_status_created_at_id_idx" ON "requests"("status", "created_at", "id");

-- CreateIndex
CREATE INDEX "quotes_provider_id_created_at_id_idx" ON "quotes"("provider_id", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "quotes_request_id_provider_id_key" ON "quotes"("request_id", "provider_id");

-- AddForeignKey
ALTER TABLE "requests" ADD CONSTRAINT "requests_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "quotes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Cross-field constraints that Prisma schema syntax cannot express.
ALTER TABLE "users" ADD CONSTRAINT "users_email_canonical"
  CHECK ("email" = lower(btrim("email")) AND char_length("email") > 0),
  ADD CONSTRAINT "users_name_nonempty" CHECK (char_length(btrim("display_name")) >= 2),
  ADD CONSTRAINT "users_demo_credentials"
  CHECK (("is_demo" AND "password_hash" IS NULL) OR
         (NOT "is_demo" AND "password_hash" IS NOT NULL AND char_length("password_hash") > 0));

ALTER TABLE "requests" ADD CONSTRAINT "requests_status_closed_at"
  CHECK (("status" = 'OPEN' AND "closed_at" IS NULL) OR
         ("status" = 'CLOSED' AND "closed_at" IS NOT NULL AND "closed_at" >= "created_at"));

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_hash_format"
  CHECK ("token_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "sessions_expiration" CHECK ("expires_at" > "created_at"),
  ADD CONSTRAINT "sessions_revocation_time"
  CHECK ("revoked_at" IS NULL OR "revoked_at" >= "created_at");

ALTER TABLE "notifications" ADD CONSTRAINT "notifications_read_time"
  CHECK ("read_at" IS NULL OR "read_at" >= "created_at");
