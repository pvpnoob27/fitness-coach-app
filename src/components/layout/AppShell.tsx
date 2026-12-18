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
  Settings,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ToastContainer } from "@/components/layout/ToastContainer";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/exercises", label: "Übungen", icon: BookOpen },
  { href: "/friends", label: "Freunde", icon: Users },
  { href: "/history", label: "Verlauf", icon: CalendarDays },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/workout": "Workout",
  "/exercises": "Übungsbibliothek",
  "/friends": "Freunde & Feed",
  "/history": "Verlauf & Kalender",
  "/settings": "Einstellungen",
  "/profile": "Mein Profil",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, activeDraft, streakStats, friendships } = useApp();

  if (pathname.startsWith("/auth")) {
    return (
      <div className="min-h-screen bg-bg text-text-primary">
        {children}
        <ToastContainer />
      </div>
    );
  }

  const normalizedPath = pathname.endsWith("/") && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;

  const pageTitle = PAGE_TITLES[normalizedPath] ?? "PulseCoach";
  const settingsActive = normalizedPath === "/settings";
  const profileActive = normalizedPath === "/profile";

  const incomingRequestCount = user
    ? friendships.filter((f) => f.status === "pending" && f.addresseeId === user.id).length
    : 0;

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      {/* Desktop Sidebar — clean & minimal */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface md:flex">
        <Link href="/" className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-text-primary">PulseCoach</p>
            <p className="text-[11px] font-medium text-text-muted">Fitness & Coaching</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? normalizedPath === "/" : normalizedPath.startsWith(item.href);
            const showLiveDot = item.href === "/workout" && Boolean(activeDraft);
            const showFriendBadge = item.href === "/friends" && incomingRequestCount > 0;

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
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      active
                        ? "bg-accent-foreground/20 text-accent-foreground"
                        : "bg-accent-soft text-accent"
                    }`}
                  >
                    Live
                  </span>
                )}
                {showFriendBadge && (
                  <span
                    className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                      active
                        ? "bg-accent-foreground text-accent"
                        : "bg-accent text-accent-foreground"
                    }`}
                  >
                    {incomingRequestCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Compact Streak Pill */}
        <div className="border-t border-border p-3.5">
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
        </div>
      </aside>

      {/* Unified Top Bar (Desktop & Mobile) with Settings Tab Top-Right */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6 md:ml-60">
        {/* Left: Brand on mobile, Page Title on desktop */}
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2 md:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">PulseCoach</span>
          </Link>
          <span className="hidden text-base font-bold text-text-primary md:inline">
            {pageTitle}
          </span>
        </div>

        {/* Right: Settings Tab + Profile/Login */}
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              settingsActive
                ? "border-accent bg-accent text-accent-foreground shadow-sm"
                : "border-border bg-surface-elevated text-text-secondary hover:border-accent hover:text-text-primary"
            }`}
            title="Einstellungen öffnen"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Einstellungen</span>
          </Link>

          {user ? (
            <Link
              href="/profile"
              className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                profileActive
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface-elevated text-text-primary hover:border-accent"
              }`}
              title={`Profil: ${user.displayName}`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-soft text-[11px] font-bold text-accent">
                {user.displayName.slice(0, 2).toUpperCase()}
              </span>
              <span className="hidden max-w-[110px] truncate sm:inline">{user.displayName}</span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong"
            >
              <LogIn className="h-3.5 w-3.5" /> Login
            </Link>
          )}
        </div>
      </header>

      {/* Active Workout Floating Banner */}
      {activeDraft && normalizedPath !== "/workout" && (
        <div className="sticky top-16 z-20 border-b border-accent/30 bg-accent-soft px-4 py-2 backdrop-blur-md md:ml-60">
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
      <main className="min-h-[calc(100vh-4rem)] pb-24 md:ml-60 md:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 md:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? normalizedPath === "/" : normalizedPath.startsWith(item.href);
            const showLiveDot = item.href === "/workout" && Boolean(activeDraft);
            const showFriendBadge = item.href === "/friends" && incomingRequestCount > 0;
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
                  {showFriendBadge && (
                    <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-accent-foreground">
                      {incomingRequestCount}
                    </span>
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
