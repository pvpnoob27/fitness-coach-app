import type { ThemeId } from "@/types";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: "dark-carbon",
    name: "Dark Carbon",
    tagline: "Tiefschwarz & Anthrazit mit Neon-Grün",
    swatches: ["#090b0f", "#1b222d", "#39e56e"],
  },
  {
    id: "clean-light",
    name: "Clean Light",
    tagline: "Minimalistisch Weiß/Grau mit Blau-Akzenten",
    swatches: ["#f4f7fb", "#ffffff", "#2563eb"],
  },
  {
    id: "cyber-synth",
    name: "Cyber Synth",
    tagline: "Dunkelviolett mit Pink & Cyan",
    swatches: ["#0e0620", "#f43f97", "#22d3ee"],
  },
  {
    id: "forest-focus",
    name: "Forest Focus",
    tagline: "Warmes Dunkelgrün mit Sand & Gold",
    swatches: ["#0a140f", "#1a2f24", "#e5b84b"],
  },
];

export const DEFAULT_THEME: ThemeId = "dark-carbon";

export function isValidTheme(value: unknown): value is ThemeId {
  return (
    value === "dark-carbon" ||
    value === "clean-light" ||
    value === "cyber-synth" ||
    value === "forest-focus"
  );
}
