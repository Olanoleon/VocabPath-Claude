"use client";

import { useEffect, useState } from "react";
import { Flame, Award, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface BadgeInfo {
  slug: string;
  name: string;
  description: string;
  earned: boolean;
  earnedAt: string | null;
}

interface GamificationData {
  xpTotal: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  badges: BadgeInfo[];
}

export default function AchievementsPage() {
  const [data, setData] = useState<GamificationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const res = await fetch("/api/learn/gamification");
      if (res.ok) {
        setData(await res.json());
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 text-center text-gray-500">
        Couldn&apos;t load your achievements. Try again later.
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 py-6">
      <h1 className="text-[28px] font-bold leading-none text-gray-900">Achievements</h1>

      <div className="grid grid-cols-3 gap-3">
        <Card tone="default" padding="sm" className="text-center">
          <p className="text-2xl font-bold text-gray-900">{data.level}</p>
          <p className="text-xs text-gray-500">Level</p>
        </Card>
        <Card tone="default" padding="sm" className="text-center">
          <p className="text-2xl font-bold text-gray-900">{data.xpTotal}</p>
          <p className="text-xs text-gray-500">Total XP</p>
        </Card>
        <Card tone="default" padding="sm" className="text-center">
          <p className="flex items-center justify-center gap-1 text-2xl font-bold text-gold-600">
            <Flame className="h-5 w-5" />
            {data.currentStreak}
          </p>
          <p className="text-xs text-gray-500">Day Streak</p>
        </Card>
      </div>

      <h2 className="text-lg font-semibold text-gray-900">Badges</h2>
      <div className="grid grid-cols-2 gap-3">
        {data.badges.map((badge) => (
          <Card
            key={badge.slug}
            padding="sm"
            className={`flex flex-col items-center gap-2 text-center ${badge.earned ? "" : "opacity-45"}`}
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full ${
                badge.earned ? "bg-gold-100 text-gold-700" : "bg-gray-100 text-gray-400"
              }`}
            >
              {badge.earned ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
            </div>
            <p className="text-sm font-bold text-gray-900">{badge.name}</p>
            <p className="text-[11px] leading-snug text-gray-500">{badge.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
