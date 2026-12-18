import type { ThemeId } from "@/types";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: "clean-light",
    name: "Studio Light",
    tagline: "Weiches Pastell-Weiß mit Obsidian & Coral-Lime-Verlauf",
    swatches: ["#f1f3f4", "#14181f", "#7be25c"],
  },
  {
    id: "dark-carbon",
    name: "Studio Dark",
    tagline: "Tiefes Obsidian mit Coral-Amber-Lime Akzenten",
    swatches: ["#0c0f14", "#f27b6d", "#7be25c"],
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

export const DEFAULT_THEME: ThemeId = "clean-light";

export function isValidTheme(value: unknown): value is ThemeId {
  return (
    value === "dark-carbon" ||
    value === "clean-light" ||
    value === "cyber-synth" ||
    value === "forest-focus"
  );
}
