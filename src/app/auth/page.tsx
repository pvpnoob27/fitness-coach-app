"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Chrome,
  Github,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function AuthPage() {
  const router = useRouter();
  const { signIn, signUp, signInWithOAuth, supabaseEnabled } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register" && !acceptedTerms) {
      setError("Bitte akzeptiere die Nutzungsbedingungen und Datenschutzerklärung.");
      return;
    }

    setSubmitting(true);

    const res =
      mode === "login"
        ? await signIn(email, password)
        : await signUp(email, password, displayName);

    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    router.push("/");
  };

  const handleOAuth = async (provider: "google" | "github") => {
    setError(null);
    const res = await signInWithOAuth(provider);
    if (res.error) setError(res.error);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Zurück zur App
        </Link>
        <ThemeSwitcher compact />
      </div>

      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src={`${basePath}/icon-192.png`}
            alt="PulseCoach Logo"
            className="mb-3 h-14 w-14 rounded-2xl shadow-md"
          />
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            {mode === "login" ? "Willkommen zurück" : "Konto erstellen"}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {mode === "login"
              ? "Melde dich an, um deine Workouts & Streaks zu synchronisieren."
              : "Starte dein persönliches Coaching mit PulseCoach."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface-elevated p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "login"
                ? "bg-accent text-accent-foreground shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Anmelden
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "register"
                ? "bg-accent text-accent-foreground shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Registrieren
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                Name / Athletenname
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="z. B. Alex"
                  className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-4 pl-10 text-sm text-text-primary outline-none transition focus:border-accent"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              E-Mail-Adresse
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-4 pl-10 text-sm text-text-primary outline-none transition focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Passwort
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mindestens 6 Zeichen"
                className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-4 pl-10 text-sm text-text-primary outline-none transition focus:border-accent"
              />
            </div>
          </div>

          {mode === "register" && (
            <label
              htmlFor="accept-terms"
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-surface-elevated/60 p-3 text-xs text-text-secondary"
            >
              <input
                id="accept-terms"
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded accent-accent"
              />
              <span className="leading-relaxed">
                Ich akzeptiere die{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-text-primary underline hover:text-accent"
                >
                  Nutzungsbedingungen
                </Link>{" "}
                (inkl. Trainingshinweis) und habe die{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-text-primary underline hover:text-accent"
                >
                  Datenschutzerklärung
                </Link>{" "}
                zur Kenntnis genommen.
              </span>
            </label>
          )}

          {error && (
            <div className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-50"
          >
            {submitting
              ? "Wird verarbeitet..."
              : mode === "login"
                ? "Jetzt anmelden"
                : "Kostenlos registrieren"}
          </button>
        </form>

        {/* OAuth Section */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-text-muted">oder weiter mit</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOAuth("google")}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated py-2.5 text-xs font-semibold text-text-primary transition hover:bg-surface-hover"
          >
            <Chrome className="h-4 w-4" /> Google
          </button>
          <button
            type="button"
            onClick={() => handleOAuth("github")}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated py-2.5 text-xs font-semibold text-text-primary transition hover:bg-surface-hover"
          >
            <Github className="h-4 w-4" /> GitHub
          </button>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-surface-elevated/80 p-3 text-xs text-text-secondary">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p>
            {supabaseEnabled ? (
              <>
                <strong>Supabase aktiv:</strong> Deine Daten werden sicher in deiner
                Cloud-Datenbank gespeichert.
              </>
            ) : (
              <>
                <strong>Lokaler Modus aktiv:</strong> Konten, Workouts & Themes werden
                lokal im Browser gespeichert. Trage für Cloud-Sync & OAuth deine
                Supabase-Daten in <code>.env.local</code> ein.
              </>
            )}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-3 text-xs text-text-muted">
          <Link href="/privacy" className="transition hover:text-text-primary hover:underline">
            Datenschutz
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms" className="transition hover:text-text-primary hover:underline">
            Nutzungsbedingungen
          </Link>
        </div>
      </div>
    </div>
  );
}
