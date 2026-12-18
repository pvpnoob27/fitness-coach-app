"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer, Volume2, VolumeX, X } from "lucide-react";
import { formatDuration } from "@/lib/format";
import { playRestTimerChime } from "@/lib/audio";

interface RestTimerProps {
  defaultSeconds: number;
  triggerCount: number; // increment to auto-start timer
  onComplete?: () => void;
}

const PRESETS = [60, 90, 120, 180];

export function RestTimer({ defaultSeconds, triggerCount, onComplete }: RestTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(defaultSeconds);
  const [remaining, setRemaining] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [finishedFlash, setFinishedFlash] = useState(false);
  const prevTrigger = useRef(triggerCount);

  // Sync default duration when user updates profile
  useEffect(() => {
    if (!running) {
      setTotalSeconds(defaultSeconds);
      setRemaining(defaultSeconds);
    }
  }, [defaultSeconds, running]);

  // Auto-start when triggerCount increments
  useEffect(() => {
    if (triggerCount > prevTrigger.current) {
      prevTrigger.current = triggerCount;
      setTotalSeconds(defaultSeconds);
      setRemaining(defaultSeconds);
      setRunning(true);
      setExpanded(true);
      setFinishedFlash(false);
    }
  }, [triggerCount, defaultSeconds]);

  // Countdown tick
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setRunning(false);
          setFinishedFlash(true);
          if (soundEnabled) {
            playRestTimerChime();
          }
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [running, soundEnabled, onComplete]);

  const startWithDuration = (sec: number) => {
    setTotalSeconds(sec);
    setRemaining(sec);
    setRunning(true);
    setFinishedFlash(false);
    setExpanded(true);
  };

  const adjustTime = (delta: number) => {
    setRemaining((prev) => {
      const next = Math.max(5, prev + delta);
      if (next > totalSeconds) setTotalSeconds(next);
      return next;
    });
  };

  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, remaining / totalSeconds)) : 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  if (!expanded) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Timer className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-primary">Pausen-Timer</p>
            <p className="text-[11px] text-text-muted">Schnellstart nach Satz</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => startWithDuration(sec)}
              className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-text-primary transition hover:border-accent hover:text-accent"
            >
              {sec}s
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-4 transition-all ${
        finishedFlash
          ? "border-accent bg-accent-soft shadow-lg"
          : "border-border bg-surface shadow-md"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Progress Ring & Time */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="5"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <span className="absolute text-sm font-bold tabular-nums text-text-primary">
              {formatDuration(remaining)}
            </span>
          </div>

          <div>
            <p className="text-sm font-bold text-text-primary">
              {finishedFlash ? "Pause beendet — Nächster Satz!" : "Rest-Timer aktiv"}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => startWithDuration(sec)}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold transition ${
                    totalSeconds === sec
                      ? "bg-accent text-accent-foreground"
                      : "bg-surface-elevated text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => adjustTime(-15)}
            className="rounded-xl border border-border bg-surface-elevated px-2.5 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            -15s
          </button>
          <button
            type="button"
            onClick={() => adjustTime(15)}
            className="rounded-xl border border-border bg-surface-elevated px-2.5 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            +15s
          </button>
          <button
            type="button"
            onClick={() => {
              if (remaining === 0) {
                setRemaining(totalSeconds);
                setFinishedFlash(false);
                setRunning(true);
              } else {
                setRunning((prev) => !prev);
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground transition hover:bg-accent-strong"
            aria-label={running ? "Pause" : "Start"}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(totalSeconds);
              setFinishedFlash(false);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
            aria-label="Zurücksetzen"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
            title={soundEnabled ? "Ton deaktivieren" : "Ton aktivieren"}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setExpanded(false);
              setFinishedFlash(false);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-primary"
            aria-label="Minimieren"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
