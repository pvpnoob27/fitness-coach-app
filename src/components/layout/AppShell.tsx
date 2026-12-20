"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  LogIn,
  Moon,
  Play,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ToastContainer } from "@/components/layout/ToastContainer";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { StreakBadgeSvg, getStreakStage } from "@/components/dashboard/StreakBadgeSvg";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const NAV_ITEMS = [
  { href: "/", label: "Start", icon: LayoutDashboard },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/exercises", label: "Übungen", icon: BookOpen },
  { href: "/friends", label: "Freunde", icon: Users },
  { href: "/history", label: "Verlauf", icon: CalendarDays },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/workout": "Workout",
  "/exercises": "Übungen",
  "/friends": "Freunde",
  "/history": "Kalender",
  "/settings": "Einstellungen",
  "/profile": "Profil",
  "/privacy": "Datenschutz",
  "/terms": "Nutzungsbedingungen",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, theme, setTheme, activeDraft, streakStats, friendships } = useApp();

  if (pathname.startsWith("/auth")) {
    return (
      <div className="min-h-screen text-text-primary">
        {children}
        <ToastContainer />
      </div>
    );
  }

  const normalizedPath =
    pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;

  const pageTitle = PAGE_TITLES[normalizedPath] ?? "PulseCoach";
  const settingsActive = normalizedPath === "/settings";
  const profileActive = normalizedPath === "/profile";
  const isLightMode = theme === "clean-light";

  const toggleLightDark = () => {
    setTheme(isLightMode ? "dark-carbon" : "clean-light");
  };

  const incomingRequestCount = user
    ? friendships.filter((f) => f.status === "pending" && f.addresseeId === user.id).length
    : 0;

  return (
    <div className="min-h-screen text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-accent-foreground focus:shadow-lg"
      >
        Zum Hauptinhalt springen
      </a>

      {/* Desktop Sidebar — sleek floating studio aesthetic */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface/85 backdrop-blur-xl md:flex">
        <Link href="/" className="flex h-20 items-center gap-3 px-5">
          <img
            src={`${basePath}/icon-192.png`}
            alt="PulseCoach"
            className="h-10 w-10 rounded-2xl shadow-md"
          />
          <div>
            <p className="text-base font-extrabold tracking-tight text-text-primary">PulseCoach</p>
            <p className="text-[11px] font-medium text-text-muted">Studio Fitness Coach</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1.5 px-3.5 py-2">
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
                className={`flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {showLiveDot && (
                  <span className="bg-brand-gradient rounded-full px-2 py-0.5 text-[10px] font-bold text-[#14181f] uppercase">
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

        {/* Bottom Sidebar: Light/Dark Switch + Compact Streak Pill */}
        <div className="space-y-2.5 border-t border-border p-4">
          <button
            type="button"
            onClick={toggleLightDark}
            className="flex w-full items-center justify-between rounded-full border border-border bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-text-secondary transition hover:border-accent hover:text-text-primary"
          >
            <span className="flex items-center gap-2">
              {isLightMode ? (
                <Sun className="h-3.5 w-3.5 text-[#e5a93c]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#7be25c]" />
              )}
              {isLightMode ? "Light Mode" : "Dark Mode"}
            </span>
            <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-text-muted">
              Wechseln
            </span>
          </button>

          <div className="flex items-center justify-between rounded-2xl bg-surface-elevated px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-text-primary shadow-xs">
                <StreakBadgeSvg streak={streakStats.currentStreak} className="h-6 w-6" />
              </div>
              <div className="leading-tight">
                <span className="block text-xs font-semibold text-text-primary">Streak</span>
                <span className="block max-w-[96px] truncate text-[10px] text-text-muted">
                  {getStreakStage(streakStats.currentStreak).title}
                </span>
              </div>
            </div>
            <span className="text-sm font-extrabold text-text-primary">
              {streakStats.currentStreak}{" "}
              <span className="text-xs font-medium text-text-muted">
                {streakStats.mode === "weekly" ? "Wo." : "Tage"}
              </span>
            </span>
          </div>
        </div>
      </aside>

      {/* Unified Top Bar (Reference Style: Clean Title + Circular Icon Buttons Top-Right) */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-bg/75 px-4 backdrop-blur-xl sm:px-6 md:ml-64">
        {/* Left: Brand on mobile, Page Title on desktop */}
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2.5 md:hidden">
            <img
              src={`${basePath}/icon-192.png`}
              alt="PulseCoach"
              className="h-9 w-9 rounded-2xl shadow-sm"
            />
            <span className="text-lg font-extrabold tracking-tight text-text-primary">
              {pageTitle === "Dashboard" ? "PulseCoach" : pageTitle}
            </span>
          </Link>
          <span className="hidden text-xl font-extrabold tracking-tight text-text-primary md:inline">
            {pageTitle}
          </span>
        </div>

        {/* Right: Circular Light/Dark Toggle + Circular Settings + Profile Pill */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLightDark}
            aria-label={isLightMode ? "In Dark Mode wechseln" : "In Light Mode wechseln"}
            title={isLightMode ? "Dark Mode aktivieren" : "Light Mode aktivieren"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-xs transition hover:scale-105 hover:border-accent"
          >
            {isLightMode ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4 text-[#f3c86b]" />
            )}
          </button>

          <Link
            href="/settings"
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-xs transition hover:scale-105 ${
              settingsActive
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-surface text-text-primary hover:border-accent"
            }`}
            title="Einstellungen öffnen"
            aria-label="Einstellungen öffnen"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {user ? (
            <Link
              href="/profile"
              className={`inline-flex h-10 items-center gap-2 rounded-full border pr-3 pl-1.5 text-xs font-semibold shadow-xs transition ${
                profileActive
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-surface text-text-primary hover:border-accent"
              }`}
              title={`Profil: ${user.displayName}`}
            >
              <UserAvatar name={user.displayName} avatarUrl={user.avatarUrl} size="xs" />
              <span className="hidden max-w-[100px] truncate sm:inline">{user.displayName}</span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-bold text-accent-foreground shadow-xs transition hover:bg-accent-strong"
            >
              <LogIn className="h-3.5 w-3.5" /> Login
            </Link>
          )}
        </div>
      </header>

      {/* Active Workout Floating Banner */}
      {activeDraft && normalizedPath !== "/workout" && (
        <div className="sticky top-16 z-20 px-4 pt-1 pb-2 md:ml-64">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full border border-border bg-surface/95 px-4 py-2 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-xs font-medium text-text-primary sm:text-sm">
              <span className="bg-brand-gradient h-2.5 w-2.5 animate-pulse rounded-full" />
              <span>
                Aktives Workout: <strong>{activeDraft.title}</strong>
              </span>
            </div>
            <Link
              href="/workout"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong"
            >
              <Play className="h-3 w-3" /> Fortsetzen
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="min-h-[calc(100vh-4rem)] pb-28 md:ml-64 md:pb-12">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 md:py-7">
          {children}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4 text-[11px] text-text-muted">
            <span>PulseCoach · Keine Tracking-Cookies</span>
            <div className="flex items-center gap-3">
              <Link href="/privacy" className="transition hover:text-text-primary hover:underline">
                Datenschutz
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/terms" className="transition hover:text-text-primary hover:underline">
                Nutzungsbedingungen
              </Link>
            </div>
          </footer>
        </div>
      </main>

      {/* Signature Dark Floating Bottom Navigation Dock with Active White Pill (Mobile) */}
      <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-3 md:hidden">
        <div
          className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-[28px] px-2.5 py-2 shadow-2xl"
          style={{ backgroundColor: "var(--dock-bg)" }}
        >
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
                style={
                  active
                    ? {
                        backgroundColor: "var(--dock-active-bg)",
                        color: "var(--dock-active-fg)",
                      }
                    : { color: "var(--dock-inactive)" }
                }
                className={`relative flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 ${
                  active ? "px-4 py-2.5 font-bold shadow-sm" : "h-11 w-11 hover:opacity-90"
                }`}
                aria-label={item.label}
              >
                <div className="relative">
                  <Icon className={`h-4 w-4 ${active ? "stroke-[2.3]" : "stroke-[1.9]"}`} />
                  {showLiveDot && (
                    <span className="bg-brand-gradient absolute -top-1 -right-1 h-2 w-2 rounded-full" />
                  )}
                  {showFriendBadge && (
                    <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f27b6d] px-1 text-[9px] font-bold text-white">
                      {incomingRequestCount}
                    </span>
                  )}
                </div>
                {active && <span className="text-xs tracking-tight">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <ToastContainer />
    </div>
  );
}
