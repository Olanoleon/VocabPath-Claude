"use client";

import { cn } from "@/lib/utils";

type ReadingDifficulty = "easy" | "medium" | "advanced";

interface ReadingDifficultyBadgeProps {
  difficulty?: string | null;
  className?: string;
}

const LABELS: Record<ReadingDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  advanced: "Advanced",
};

const STYLES: Record<ReadingDifficulty, string> = {
  easy: "bg-success-500/15 text-success-600 border-success-500/30",
  medium: "bg-gold-100 text-gold-700 border-gold-200",
  advanced: "bg-primary-50 text-primary-700 border-primary-200",
};

function normalizeDifficulty(value?: string | null): ReadingDifficulty {
  const normalized = String(value || "").toLowerCase();
  if (normalized === "easy" || normalized === "advanced") return normalized;
  return "medium";
}

export function ReadingDifficultyBadge({
  difficulty,
  className,
}: ReadingDifficultyBadgeProps) {
  const normalized = normalizeDifficulty(difficulty);

  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-semibold",
        STYLES[normalized],
        className
      )}
      title={`Reading difficulty: ${LABELS[normalized]}`}
    >
      {LABELS[normalized]}
    </span>
  );
}
