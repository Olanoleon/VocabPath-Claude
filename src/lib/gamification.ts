import { prisma } from "@/lib/db";

export const XP_INTRO = 10;
export const XP_PRACTICE = 15;
export const XP_TEST_PASS = 50;

export interface BadgeDefinition {
  slug: string;
  name: string;
  description: string;
}

interface BadgeCheckContext {
  currentStreak: number;
  sectionsPassedCount: number;
  wordsMasteredCount: number;
}

// Badge *definitions* live here in code; only which slugs a learner has
// earned (and when) is persisted, in LearnerBadge.
export const BADGES: (BadgeDefinition & { check: (ctx: BadgeCheckContext) => boolean })[] = [
  {
    slug: "first-unit",
    name: "First Unit",
    description: "Completed your first unit",
    check: (c) => c.sectionsPassedCount >= 1,
  },
  {
    slug: "streak-7",
    name: "7-Day Streak",
    description: "Practiced 7 days running",
    check: (c) => c.currentStreak >= 7,
  },
  {
    slug: "streak-30",
    name: "30-Day Streak",
    description: "Practiced 30 days running",
    check: (c) => c.currentStreak >= 30,
  },
  {
    slug: "words-50",
    name: "50 Words",
    description: "Learned 50 words",
    check: (c) => c.wordsMasteredCount >= 50,
  },
];

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isConsecutiveDay(previous: Date, now: Date): boolean {
  const prevDay = Date.UTC(previous.getUTCFullYear(), previous.getUTCMonth(), previous.getUTCDate());
  const nowDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return nowDay - prevDay === 24 * 60 * 60 * 1000;
}

/**
 * Award XP for a completed learning activity, updating the daily streak
 * (at most once per calendar day) and checking for newly-earned badges.
 * Safe to call from any route after a progress-changing action.
 */
export async function awardActivityXp(userId: string, xpAmount: number): Promise<void> {
  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { xpTotal: true, currentStreak: true, longestStreak: true, lastActivityDate: true },
  });
  if (!user) return;

  let { xpTotal, currentStreak, longestStreak, lastActivityDate } = user;
  xpTotal += xpAmount;

  if (!lastActivityDate || !isSameCalendarDay(lastActivityDate, now)) {
    currentStreak = lastActivityDate && isConsecutiveDay(lastActivityDate, now) ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    lastActivityDate = now;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { xpTotal, currentStreak, longestStreak, lastActivityDate },
  });

  await checkAndAwardBadges(userId);
}

async function checkAndAwardBadges(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { currentStreak: true },
  });
  if (!user) return;

  const [sectionsPassedCount, passedSections, earned] = await Promise.all([
    prisma.learnerSectionProgress.count({ where: { userId, testPassed: true } }),
    prisma.learnerSectionProgress.findMany({
      where: { userId, testPassed: true },
      select: { section: { select: { _count: { select: { sectionVocabulary: true } } } } },
    }),
    prisma.learnerBadge.findMany({ where: { userId }, select: { slug: true } }),
  ]);

  const wordsMasteredCount = passedSections.reduce(
    (sum, p) => sum + p.section._count.sectionVocabulary,
    0
  );
  const earnedSlugs = new Set(earned.map((e) => e.slug));

  const ctx: BadgeCheckContext = {
    currentStreak: user.currentStreak,
    sectionsPassedCount,
    wordsMasteredCount,
  };

  const newlyEarned = BADGES.filter((b) => !earnedSlugs.has(b.slug) && b.check(ctx));
  if (newlyEarned.length === 0) return;

  await prisma.learnerBadge.createMany({
    data: newlyEarned.map((b) => ({ userId, slug: b.slug })),
    skipDuplicates: true,
  });
}
