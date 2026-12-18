"use client";

import React, { useId } from "react";

export interface StreakStage {
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  minStreak: number;
  title: string;
  subtitle: string;
}

export const STREAK_STAGES: StreakStage[] = [
  {
    level: 0,
    minStreak: 0,
    title: "Zerbrochenes Streichholz",
    subtitle: "Starte ein Workout, um den Funken zu entzünden",
  },
  {
    level: 1,
    minStreak: 1,
    title: "Entzündetes Streichholz",
    subtitle: "Der erste Funke brennt — bleib dran!",
  },
  {
    level: 2,
    minStreak: 3,
    title: "Brennende Fackel",
    subtitle: "Starker Rhythmus, deine Routine steht",
  },
  {
    level: 3,
    minStreak: 6,
    title: "Lagerfeuer",
    subtitle: "Konstante Power über Wochen hinweg",
  },
  {
    level: 4,
    minStreak: 10,
    title: "Blitz-Flamme",
    subtitle: "Unaufhaltsame Trainings-Energie",
  },
  {
    level: 5,
    minStreak: 15,
    title: "Phönix-Flamme",
    subtitle: "Elite-Disziplin auf höchstem Niveau",
  },
  {
    level: 6,
    minStreak: 25,
    title: "Gekrönte Supernova",
    subtitle: "Absolute Legenden-Streak",
  },
];

export function getStreakStage(streak: number): StreakStage {
  const safe = Math.max(0, Math.floor(streak));
  let current = STREAK_STAGES[0];
  for (const stage of STREAK_STAGES) {
    if (safe >= stage.minStreak) {
      current = stage;
    }
  }
  return current;
}

export function getNextStreakStage(streak: number): StreakStage | null {
  const safe = Math.max(0, Math.floor(streak));
  return STREAK_STAGES.find((s) => s.minStreak > safe) ?? null;
}

interface StreakBadgeSvgProps {
  /** Pass either streak count or an explicit stage level (0–6) */
  streak?: number;
  level?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * 7-stage geometric vector streak emblems styled to match the PulseCoach logo:
 * crisp obsidian/primary strokes paired with the signature Coral -> Amber -> Lime gradient.
 */
export function StreakBadgeSvg({
  streak = 0,
  level,
  className = "h-12 w-12",
}: StreakBadgeSvgProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `streak-grad-${uid}`;
  const activeLevel = level !== undefined ? level : getStreakStage(streak).level;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={STREAK_STAGES[activeLevel].title}
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="52" x2="52" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F27B6D" />
          <stop offset="50%" stopColor="#F3C86B" />
          <stop offset="100%" stopColor="#7BE25C" />
        </linearGradient>
      </defs>

      {/* STAGE 0: Zerbrochenes Streichholz */}
      {activeLevel === 0 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Upper broken half */}
          <path
            d="M19 45L29 35"
            stroke="currentColor"
            strokeWidth="3.6"
            opacity="0.55"
          />
          {/* Jagged fracture gap + lower/right broken half */}
          <path
            d="M35 28L45 18"
            stroke="currentColor"
            strokeWidth="3.6"
            opacity="0.7"
          />
          {/* Unlit match head */}
          <circle
            cx="47"
            cy="16"
            r="4.5"
            fill="currentColor"
            opacity="0.4"
          />
          {/* Minimal break splinters */}
          <path
            d="M28 28L31 25M34 36L37 33"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.35"
          />
        </g>
      )}

      {/* STAGE 1: Entzündetes Streichholz */}
      {activeLevel === 1 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Sleek diagonal matchstick */}
          <path
            d="M16 50L34 32"
            stroke="currentColor"
            strokeWidth="3.8"
          />
          {/* Match head */}
          <circle cx="36" cy="30" r="3.4" fill="currentColor" />
          {/* Delicate Coral -> Amber -> Lime flame */}
          <path
            d="M40 27C44.5 23 47 17.5 43.5 11.5C40.5 15.5 36.5 17 36 22C35.7 25 37.5 27.5 40 27Z"
            fill={`url(#${gradId})`}
          />
          {/* Subtle spark dot */}
          <circle cx="48" cy="14" r="1.8" fill={`url(#${gradId})`} />
        </g>
      )}

      {/* STAGE 2: Brennende Fackel */}
      {activeLevel === 2 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Minimalist geometric torch handle */}
          <path
            d="M27 36L37 36L34.5 53C34.2 54.4 33.1 55.2 32 55.2C30.9 55.2 29.8 54.4 29.5 53L27 36Z"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <path d="M24 36H40" stroke="currentColor" strokeWidth="3.4" />
          {/* Tall clean gradient flame */}
          <path
            d="M32 31C38.5 31 42 26.2 42 21C42 15.5 37 11.5 34 8C33.5 12.2 31 14 29.2 12.5C25.5 15.2 22 18.8 22 23C22 27.8 26.2 31 32 31Z"
            fill={`url(#${gradId})`}
          />
          {/* Inner crisp cutout */}
          <path
            d="M32 28.5C34.8 28.5 36.2 26.3 36.2 24C36.2 21.8 34.4 20 32.5 18.4C31.2 20.5 28.5 21.8 28.5 24.4C28.5 26.8 30 28.5 32 28.5Z"
            fill="var(--surface)"
            opacity="0.85"
          />
        </g>
      )}

      {/* STAGE 3: Lagerfeuer */}
      {activeLevel === 3 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Crossed geometric logs */}
          <path d="M16 51L48 43" stroke="currentColor" strokeWidth="3.6" />
          <path d="M16 43L48 51" stroke="currentColor" strokeWidth="3.6" />
          {/* Full layered campfire flame */}
          <path
            d="M32 41C41 41 46 35 46 27.5C46 21 41.5 16.5 38 13C38.2 16.8 36 18.5 34.2 17.5C34.5 13 31.8 9.2 28.5 7C28.8 12.2 24.8 15.2 22 19C19.5 22.3 18 25.2 18 28.5C18 35.8 23.8 41 32 41Z"
            fill={`url(#${gradId})`}
          />
          {/* Inner stylized flame core */}
          <path
            d="M32 37.5C35.8 37.5 38 34.8 38 31.5C38 28.4 35.4 26 32.6 23.6C31.4 26.5 27.2 28.2 27.2 31.8C27.2 35.2 29.2 37.5 32 37.5Z"
            fill="var(--surface)"
            opacity="0.88"
          />
        </g>
      )}

      {/* STAGE 4: Blitz-Flamme */}
      {activeLevel === 4 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Outer obsidian geometric shield-flame contour */}
          <path
            d="M32 54C44.5 54 50 45.2 50 35C50 25 42.5 17 34.5 9.5C33.8 14.5 30.5 17.2 27.5 15.5C21 20.5 14 27 14 35.5C14 45.8 21.5 54 32 54Z"
            stroke="currentColor"
            strokeWidth="3.4"
          />
          {/* Sharp high-voltage lightning bolt in Coral -> Amber -> Lime */}
          <path
            d="M35.5 17L23 34H32L28.5 48L41.5 30.5H32.5L35.5 17Z"
            fill={`url(#${gradId})`}
          />
        </g>
      )}

      {/* STAGE 5: Phönix-Flamme */}
      {activeLevel === 5 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Sweeping minimalist obsidian phoenix wings */}
          <path
            d="M11 26C14 36 21 43 32 45C43 43 50 36 53 26"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <path
            d="M16 19C19 27 24 32 32 34C40 32 45 27 48 19"
            stroke="currentColor"
            strokeWidth="2.8"
            opacity="0.7"
          />
          {/* Rising gradient phoenix crest flame */}
          <path
            d="M32 52C38.5 47 42 40.5 42 33.5C42 25.5 37.5 17 32 10C26.5 17 22 25.5 22 33.5C22 40.5 25.5 47 32 52Z"
            fill={`url(#${gradId})`}
          />
          {/* Clean geometric center diamond */}
          <path
            d="M32 24L36.5 33L32 41L27.5 33L32 24Z"
            fill="var(--surface)"
            opacity="0.9"
          />
        </g>
      )}

      {/* STAGE 6: Gekrönte Supernova (Legende) */}
      {activeLevel === 6 && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Minimalist obsidian crown above */}
          <path
            d="M20 20L24 11L32 16.5L40 11L44 20H20Z"
            stroke="currentColor"
            strokeWidth="3"
          />
          {/* Radiant gradient supernova diamond-flame */}
          <path
            d="M32 25C36 32.5 42 36.5 48 39.5C41.5 42.5 36 47 32 55C28 47 22.5 42.5 16 39.5C22 36.5 28 32.5 32 25Z"
            fill={`url(#${gradId})`}
          />
          {/* Inner precision star cutout */}
          <circle cx="32" cy="39.5" r="4.2" fill="var(--surface)" />
          {/* Orbital accent sparks */}
          <circle cx="14" cy="27" r="2" fill={`url(#${gradId})`} />
          <circle cx="50" cy="27" r="2" fill={`url(#${gradId})`} />
          <circle cx="32" cy="7" r="1.8" fill={`url(#${gradId})`} />
        </g>
      )}
    </svg>
  );
}
