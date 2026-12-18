"use client";

import React from "react";
import type { MuscleGroup } from "@/types";

interface AnatomySvgProps {
  primary: MuscleGroup;
  secondary?: MuscleGroup[];
  showBothViews?: boolean;
  className?: string;
}

export function AnatomySvg({
  primary,
  secondary = [],
  showBothViews = false,
  className = "h-36 w-auto",
}: AnatomySvgProps) {
  const getStyle = (group: MuscleGroup): { fill: string; opacity: number } => {
    if (primary === "ganzkoerper") {
      return { fill: "var(--accent)", opacity: 0.85 };
    }
    if (primary === "cardio") {
      if (group === "beine" || group === "core") {
        return { fill: "var(--accent)", opacity: 0.9 };
      }
      return { fill: "var(--accent-secondary)", opacity: 0.65 };
    }
    if (primary === group) {
      return { fill: "var(--accent)", opacity: 0.96 };
    }
    if (secondary.includes(group) || secondary.includes("ganzkoerper")) {
      return { fill: "var(--accent-secondary)", opacity: 0.7 };
    }
    return { fill: "var(--muscle-base)", opacity: 0.9 };
  };

  const chest = getStyle("brust");
  const back = getStyle("ruecken");
  const legs = getStyle("beine");
  const shoulders = getStyle("schultern");
  const arms = getStyle("arme");
  const core = getStyle("core");

  const preferBack = primary === "ruecken";

  const FrontFigure = (
    <svg viewBox="0 0 120 220" className="h-full w-auto" aria-label="Muskel-Anatomie Vorderansicht">
      {/* Head & Neck */}
      <circle cx="60" cy="22" r="13" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" strokeWidth="1.5" />
      <rect x="54" y="34" width="12" height="9" rx="3" fill="var(--muscle-base)" />

      {/* Shoulders (Delts) */}
      <ellipse cx="33" cy="52" rx="10" ry="8" fill={shoulders.fill} opacity={shoulders.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <ellipse cx="87" cy="52" rx="10" ry="8" fill={shoulders.fill} opacity={shoulders.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />

      {/* Chest (Pecs) */}
      <path
        d="M41 46 Q60 43 79 46 L77 68 Q60 73 43 68 Z"
        fill={chest.fill}
        opacity={chest.opacity}
        stroke="var(--muscle-stroke)"
        strokeWidth="1.2"
      />
      <line x1="60" y1="46" x2="60" y2="69" stroke="var(--surface)" strokeWidth="1.4" opacity="0.7" />

      {/* Core (Abs & Obliques) */}
      <path
        d="M45 71 L75 71 L72 108 Q60 113 48 108 Z"
        fill={core.fill}
        opacity={core.opacity}
        stroke="var(--muscle-stroke)"
        strokeWidth="1.2"
      />
      <line x1="60" y1="73" x2="60" y2="107" stroke="var(--surface)" strokeWidth="1.2" opacity="0.55" />
      <line x1="48" y1="83" x2="72" y2="83" stroke="var(--surface)" strokeWidth="1.1" opacity="0.55" />
      <line x1="49" y1="95" x2="71" y2="95" stroke="var(--surface)" strokeWidth="1.1" opacity="0.55" />

      {/* Arms (Biceps & Forearms) */}
      <rect x="21" y="59" width="13" height="32" rx="6" fill={arms.fill} opacity={arms.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="86" y="59" width="13" height="32" rx="6" fill={arms.fill} opacity={arms.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="19" y="92" width="11" height="30" rx="5" fill={arms.fill} opacity={arms.opacity * 0.85} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="90" y="92" width="11" height="30" rx="5" fill={arms.fill} opacity={arms.opacity * 0.85} stroke="var(--muscle-stroke)" strokeWidth="1" />

      {/* Pelvis */}
      <path d="M44 109 L76 109 L80 123 L40 123 Z" fill="var(--muscle-base)" opacity="0.85" />

      {/* Legs (Quads & Calves) */}
      <path d="M40 123 L57 123 L55 168 L42 168 Z" rx="6" fill={legs.fill} opacity={legs.opacity} stroke="var(--muscle-stroke)" strokeWidth="1.1" />
      <path d="M63 123 L80 123 L78 168 L65 168 Z" rx="6" fill={legs.fill} opacity={legs.opacity} stroke="var(--muscle-stroke)" strokeWidth="1.1" />
      <path d="M43 171 L54 171 L52 210 L44 210 Z" fill={legs.fill} opacity={legs.opacity * 0.88} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <path d="M66 171 L77 171 L76 210 L68 210 Z" fill={legs.fill} opacity={legs.opacity * 0.88} stroke="var(--muscle-stroke)" strokeWidth="1" />
    </svg>
  );

  const BackFigure = (
    <svg viewBox="0 0 120 220" className="h-full w-auto" aria-label="Muskel-Anatomie Rückansicht">
      {/* Head & Neck */}
      <circle cx="60" cy="22" r="13" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" strokeWidth="1.5" />
      <rect x="54" y="34" width="12" height="9" rx="3" fill="var(--muscle-base)" />

      {/* Traps & Upper Back + Lats */}
      <path
        d="M46 41 L60 36 L74 41 L82 60 L74 92 L60 98 L46 92 L38 60 Z"
        fill={back.fill}
        opacity={back.opacity}
        stroke="var(--muscle-stroke)"
        strokeWidth="1.2"
      />
      {/* Lower back */}
      <path
        d="M48 93 L72 93 L70 110 L50 110 Z"
        fill={back.fill}
        opacity={back.opacity * 0.9}
        stroke="var(--muscle-stroke)"
        strokeWidth="1"
      />
      <line x1="60" y1="40" x2="60" y2="108" stroke="var(--surface)" strokeWidth="1.3" opacity="0.55" />

      {/* Rear Delts */}
      <ellipse cx="33" cy="52" rx="10" ry="8" fill={shoulders.fill} opacity={shoulders.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <ellipse cx="87" cy="52" rx="10" ry="8" fill={shoulders.fill} opacity={shoulders.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />

      {/* Arms (Triceps & Forearms) */}
      <rect x="21" y="59" width="13" height="32" rx="6" fill={arms.fill} opacity={arms.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="86" y="59" width="13" height="32" rx="6" fill={arms.fill} opacity={arms.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="19" y="92" width="11" height="30" rx="5" fill={arms.fill} opacity={arms.opacity * 0.85} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <rect x="90" y="92" width="11" height="30" rx="5" fill={arms.fill} opacity={arms.opacity * 0.85} stroke="var(--muscle-stroke)" strokeWidth="1" />

      {/* Glutes */}
      <path d="M42 110 L59 110 L58 130 L40 128 Z" fill={legs.fill} opacity={legs.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <path d="M61 110 L78 110 L80 128 L62 130 Z" fill={legs.fill} opacity={legs.opacity} stroke="var(--muscle-stroke)" strokeWidth="1" />

      {/* Hamstrings & Calves */}
      <path d="M41 131 L57 131 L55 168 L42 168 Z" fill={legs.fill} opacity={legs.opacity * 0.95} stroke="var(--muscle-stroke)" strokeWidth="1.1" />
      <path d="M63 131 L79 131 L78 168 L65 168 Z" fill={legs.fill} opacity={legs.opacity * 0.95} stroke="var(--muscle-stroke)" strokeWidth="1.1" />
      <path d="M43 171 L54 171 L52 210 L44 210 Z" fill={legs.fill} opacity={legs.opacity * 0.88} stroke="var(--muscle-stroke)" strokeWidth="1" />
      <path d="M66 171 L77 171 L76 210 L68 210 Z" fill={legs.fill} opacity={legs.opacity * 0.88} stroke="var(--muscle-stroke)" strokeWidth="1" />
    </svg>
  );

  if (showBothViews) {
    return (
      <div className={`flex items-center justify-center gap-4 ${className}`}>
        <div className="flex h-full flex-col items-center">
          <div className="h-full">{FrontFigure}</div>
          <span className="mt-1 text-[10px] font-semibold tracking-wider text-text-muted uppercase">
            Vorne
          </span>
        </div>
        <div className="flex h-full flex-col items-center">
          <div className="h-full">{BackFigure}</div>
          <span className="mt-1 text-[10px] font-semibold tracking-wider text-text-muted uppercase">
            Hinten
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {preferBack ? BackFigure : FrontFigure}
    </div>
  );
}
