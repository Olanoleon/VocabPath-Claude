import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { BADGES } from "@/lib/gamification";

export async function GET() {
  try {
    const session = await requireAuth();

    const [user, earned] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.userId },
        select: { xpTotal: true, currentStreak: true, longestStreak: true },
      }),
      prisma.learnerBadge.findMany({
        where: { userId: session.userId },
        select: { slug: true, earnedAt: true },
      }),
    ]);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const earnedBySlug = new Map(earned.map((e) => [e.slug, e.earnedAt]));
    const badges = BADGES.map((b) => ({
      slug: b.slug,
      name: b.name,
      description: b.description,
      earned: earnedBySlug.has(b.slug),
      earnedAt: earnedBySlug.get(b.slug) ?? null,
    }));

    return NextResponse.json({
      xpTotal: user.xpTotal,
      level: Math.floor(user.xpTotal / 500) + 1,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      badges,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error";
    if (message === "Unauthorized") {
      return NextResponse.json({ error: message }, { status: 401 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
