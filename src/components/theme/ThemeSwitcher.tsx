"use client";

import React from "react";
import { Check, Palette } from "lucide-react";
import { THEMES } from "@/lib/themes";
import { useApp } from "@/context/AppProvider";

interface ThemeSwitcherProps {
  compact?: boolean;
}

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const { theme, setTheme, pushToast } = useApp();

  const handleSelect = (id: (typeof THEMES)[number]["id"], name: string) => {
    if (id === theme) return;
    setTheme(id);
    pushToast({
      title: `Theme: ${name}`,
      description: "Farbschema wurde gespeichert.",
      type: "info",
    });
  };

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated p-1">
        <Palette className="ml-1.5 h-3.5 w-3.5 text-text-muted" />
        {THEMES.map((item) => {
          const active = item.id === theme;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id, item.name)}
              title={`${item.name} — ${item.tagline}`}
              className={`relative flex h-7 w-7 items-center justify-center rounded-lg transition-all ${
                active
                  ? "ring-2 ring-accent ring-offset-1 ring-offset-surface-elevated scale-105"
                  : "opacity-75 hover:opacity-100"
              }`}
              style={{
                background: `linear-gradient(135deg, ${item.swatches[0]} 50%, ${item.swatches[2]} 50%)`,
              }}
            >
              {active && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {THEMES.map((item) => {
        const active = item.id === theme;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id, item.name)}
            className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              active
                ? "border-accent bg-accent-soft shadow-sm"
                : "border-border bg-surface-elevated/60 hover:border-text-muted hover:bg-surface-hover"
            }`}
          >
            <div className="min-w-0 pr-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-text-primary">{item.name}</span>
                {active && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                    <Check className="h-3 w-3" /> Aktiv
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-text-secondary">{item.tagline}</p>
            </div>
            <div className="flex shrink-0 items-center -space-x-1.5">
              {item.swatches.map((color, idx) => (
                <span
                  key={idx}
                  className="h-7 w-7 rounded-full border-2 border-surface shadow-sm"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
