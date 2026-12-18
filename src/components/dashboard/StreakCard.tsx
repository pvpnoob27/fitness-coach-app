"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, ChevronDown, ChevronUp, Settings2 } from "lucide-react";
import type { StreakStats } from "@/types";
import {
  STREAK_STAGES,
  StreakBadgeSvg,
  getNextStreakStage,
  getStreakStage,
} from "@/components/dashboard/StreakBadgeSvg";

interface StreakCardProps {
  stats: StreakStats;
}

export function StreakCard({ stats }: StreakCardProps) {
  const [showStages, setShowStages] = useState(false);

  const pct = Math.min(100, Math.round((stats.workoutsThisWeek / stats.weeklyGoal) * 100));
  const unitLabel = stats.mode === "weekly" ? "Wochen-Streak" : "Tage-Streak";
  const unitShort = stats.mode === "weekly" ? "Wo." : "Tage";

  const stage = getStreakStage(stats.currentStreak);
  const nextStage = getNextStreakStage(stats.currentStreak);
  const remainingForNext = nextStage ? Math.max(1, nextStage.minStreak - stats.currentStreak) : 0;

  return (
    <section className="studio-card relative overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Dynamic 7-stage Vector Emblem */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] border border-border bg-surface-elevated/80 text-text-primary shadow-xs">
            <StreakBadgeSvg streak={stats.currentStreak} className="h-12 w-12" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-xs font-semibold text-text-muted">{unitLabel}</p>
              <span className="rounded-full bg-surface-elevated px-2 py-0.5 text-[10px] font-bold text-text-secondary">
                Stufe {stage.level + 1}/7
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums text-text-primary">
                {stats.currentStreak}
              </span>
              <span className="text-sm font-semibold text-text-secondary">
                {stats.mode === "weekly"
                  ? stats.currentStreak === 1
                    ? "Woche"
                    : "Wochen"
                  : stats.currentStreak === 1
                    ? "Tag"
                    : "Tage"}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: stats.weeklyGoalMet
                    ? "rgba(123, 226, 92, 0.22)"
                    : "rgba(242, 123, 109, 0.18)",
                  color: stats.weeklyGoalMet ? "#3ca828" : "#d95b4e",
                }}
              >
                {stats.weeklyGoalMet ? "Ziel erreicht" : `${pct}%`}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-text-primary">{stage.title}</p>
          </div>
        </div>

        <Link
          href="/settings?tab=training"
          title="Streak-Ziel in den Einstellungen anpassen"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary transition hover:border-accent hover:text-text-primary"
        >
          <Settings2 className="h-4 w-4" />
        </Link>
      </div>

      {/* Signature Thick Coral -> Amber -> Lime Pill Progress Bar */}
      <div className="mt-5">
        <div className="relative h-11 w-full overflow-hidden rounded-full bg-surface-elevated p-1">
          <div
            className="bg-brand-gradient absolute inset-y-1 left-1 rounded-full transition-all duration-500"
            style={{
              width:
                pct >= 100
                  ? "calc(100% - 0.5rem)"
                  : `calc(${Math.max(pct, 28)}% - 0.25rem)`,
            }}
          />
          <div className="relative z-10 flex h-full w-full items-center justify-between px-3.5">
            <span className="whitespace-nowrap text-xs font-bold text-[#14181f]">
              Wochenziel
            </span>
            <span
              className={`shrink-0 whitespace-nowrap text-xs font-bold tabular-nums ${
                pct >= 85 ? "text-[#14181f]" : "text-text-primary"
              }`}
            >
              {stats.workoutsThisWeek} / {stats.weeklyGoal}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Meta + Toggle for all 7 Stages */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Award className="h-4 w-4 text-[#e5a93c]" />
          Rekord:{" "}
          <strong className="text-text-primary">
            {stats.longestStreak} {unitShort}
          </strong>
          {nextStage && (
            <span className="hidden text-text-muted sm:inline">
              · Noch {remainingForNext} bis {nextStage.title}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => setShowStages((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-text-primary transition hover:border-accent"
        >
          Alle 7 Stufen
          {showStages ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Expandable 7-Stage Showcase */}
      {showStages && (
        <div className="mt-3.5 grid grid-cols-7 gap-1.5 rounded-2xl border border-border bg-surface-elevated/60 p-2.5">
          {STREAK_STAGES.map((s) => {
            const unlocked = stats.currentStreak >= s.minStreak;
            const isCurrent = stage.level === s.level;
            return (
              <div
                key={s.level}
                title={`${s.title} (ab ${s.minStreak} ${unitShort})`}
                className={`flex flex-col items-center rounded-xl p-1.5 text-center transition ${
                  isCurrent
                    ? "border border-accent bg-surface shadow-xs"
                    : unlocked
                      ? "bg-surface/60"
                      : "opacity-45"
                }`}
              >
                <StreakBadgeSvg level={s.level} className="h-8 w-8 text-text-primary" />
                <span className="mt-1 text-[10px] font-bold tabular-nums text-text-primary">
                  {s.minStreak === 0 ? "0" : `${s.minStreak}+`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
