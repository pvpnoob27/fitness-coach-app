"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  CalendarDays,
  Dumbbell,
  Flame,
  LayoutDashboard,
  LogIn,
  Play,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ToastContainer } from "@/components/layout/ToastContainer";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/exercises", label: "Übungen", icon: BookOpen },
  { href: "/history", label: "Verlauf", icon: CalendarDays },
  { href: "/profile", label: "Profil", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, activeDraft, streakStats } = useApp();

  // Auth pages render standalone cleanly
  if (pathname.startsWith("/auth")) {
    return (
      <div className="min-h-screen bg-bg text-text-primary">
        {children}
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-text-primary">PulseCoach</p>
            <p className="text-[11px] font-medium text-text-muted">Fitness & Performance</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const showLiveDot = item.href === "/workout" && Boolean(activeDraft);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {showLiveDot && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      active
                        ? "bg-accent-foreground/20 text-accent-foreground"
                        : "bg-accent-soft text-accent"
                    }`}
                  >
                    Live
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-border p-4">
          {/* Mini Streak Badge */}
          <div className="flex items-center justify-between rounded-xl bg-surface-elevated px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-accent" />
              <span className="text-xs font-medium text-text-secondary">Streak</span>
            </div>
            <span className="text-sm font-bold text-text-primary">
              {streakStats.currentStreak}{" "}
              <span className="text-xs font-normal text-text-muted">
                {streakStats.mode === "weekly" ? "Wo." : "Tage"}
              </span>
            </span>
          </div>

          {/* Theme Switcher */}
          <div className="flex justify-center">
            <ThemeSwitcher compact />
          </div>

          {/* User Card */}
          {user ? (
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated/60 p-2.5 transition hover:bg-surface-hover"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
                {user.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {user.displayName}
                </p>
                <p className="truncate text-[11px] text-text-muted">{user.email}</p>
              </div>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              <LogIn className="h-4 w-4" />
              Anmelden
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Activity className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight">PulseCoach</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeSwitcher compact />
          {!user && (
            <Link
              href="/auth"
              className="rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-foreground"
            >
              Login
            </Link>
          )}
        </div>
      </header>

      {/* Active Workout Floating Banner (if user navigates away mid-workout) */}
      {activeDraft && pathname !== "/workout" && (
        <div className="sticky top-14 z-20 border-b border-accent/30 bg-accent-soft px-4 py-2 backdrop-blur-md md:top-0 md:ml-64">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-primary sm:text-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>
                Aktives Workout: <strong>{activeDraft.title}</strong>
              </span>
            </div>
            <Link
              href="/workout"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground transition hover:bg-accent-strong"
            >
              <Play className="h-3 w-3" /> Fortsetzen
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="min-h-[calc(100vh-3.5rem)] pb-24 md:ml-64 md:min-h-screen md:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 md:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const showLiveDot = item.href === "/workout" && Boolean(activeDraft);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
                  active ? "text-accent" : "text-text-muted hover:text-text-primary"
                }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : ""}`} />
                  {showLiveDot && (
                    <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-accent" />
                  )}
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <ToastContainer />
    </div>
  );
}
