-- Learners move to passwordless email-OTP login; admin roles keep a password.
ALTER TABLE "users"
  ALTER COLUMN "password_hash" DROP NOT NULL;

-- DB-backed one-time login codes (replaces the in-memory verification-code
-- store, which doesn't survive multi-instance/redeploys).
CREATE TABLE "login_otps" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "organization_id" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_otps_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "login_otps_user_id_idx" ON "login_otps"("user_id");

ALTER TABLE "login_otps"
  ADD CONSTRAINT "login_otps_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
