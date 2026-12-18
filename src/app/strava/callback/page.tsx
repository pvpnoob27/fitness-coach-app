"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { exchangeStravaCode } from "@/lib/strava";

export default function StravaCallbackPage() {
  const router = useRouter();
  const { user, authLoading, refreshStravaStatus, pushToast } = useApp();
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verbinde deinen Strava-Account...");

  useEffect(() => {
    if (authLoading) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const errParam = params.get("error");
    const code = params.get("code");

    if (errParam) {
      setState("error");
      setMessage("Strava-Verknüpfung wurde abgebrochen.");
      return;
    }

    if (!code) {
      setState("error");
      setMessage("Kein Autorisierungscode von Strava erhalten.");
      return;
    }

    if (!user || user.id.startsWith("local-")) {
      setState("error");
      setMessage("Bitte melde dich zuerst in deinem PulseCoach-Konto an.");
      return;
    }

    let cancelled = false;
    (async () => {
      const res = await exchangeStravaCode(code);
      if (cancelled) return;
      if (!res.ok) {
        setState("error");
        setMessage(res.error ?? "Strava-Verbindung fehlgeschlagen.");
        return;
      }

      await refreshStravaStatus();
      setState("success");
      setMessage(
        res.athleteName
          ? `Erfolgreich mit Strava verbunden (${res.athleteName})!`
          : "Erfolgreich mit Strava verbunden!"
      );
      pushToast({
        title: "Strava verbunden!",
        description: "Deine Workouts können jetzt automatisch auf Strava gepostet werden.",
        type: "success",
      });
      setTimeout(() => {
        router.replace("/settings?tab=data");
      }, 1200);
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, pushToast, refreshStravaStatus, router, user]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <div className="studio-card w-full rounded-[28px] p-8">
        {state === "loading" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#fc4c02]" />
            <h1 className="mt-4 text-lg font-bold text-text-primary">Strava-Verknüpfung</h1>
            <p className="mt-1 text-sm text-text-secondary">{message}</p>
          </>
        )}

        {state === "success" && (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#58cc3e]" />
            <h1 className="mt-4 text-lg font-bold text-text-primary">Verbunden!</h1>
            <p className="mt-1 text-sm text-text-secondary">{message}</p>
          </>
        )}

        {state === "error" && (
          <>
            <AlertCircle className="mx-auto h-10 w-10 text-danger" />
            <h1 className="mt-4 text-lg font-bold text-text-primary">Verbindung fehlgeschlagen</h1>
            <p className="mt-1 text-sm text-text-secondary">{message}</p>
            <Link
              href="/settings?tab=data"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-xs font-bold text-accent-foreground"
            >
              Zurück zu den Einstellungen
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
