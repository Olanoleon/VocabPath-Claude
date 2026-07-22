-- Gamification: XP total, daily streak, and earned badges.
ALTER TABLE "users"
  ADD COLUMN "xp_total" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "current_streak" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "longest_streak" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "last_activity_date" TIMESTAMP(3);

CREATE TABLE "learner_badges" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "earned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learner_badges_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "learner_badges_user_id_slug_key" ON "learner_badges"("user_id", "slug");

ALTER TABLE "learner_badges"
  ADD CONSTRAINT "learner_badges_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
