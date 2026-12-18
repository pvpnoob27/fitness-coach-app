"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, Unlink } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { buildStravaOAuthUrl } from "@/lib/strava";

export function StravaConnectCard() {
  const { user, stravaStatus, setStravaAutoPost, disconnectStrava, pushToast } = useApp();
  const [busy, setBusy] = useState(false);

  const isLocalOnly = !user || user.id.startsWith("local-");

  const handleConnect = () => {
    if (!stravaStatus.clientId) {
      pushToast({
        title: "Strava noch nicht eingerichtet",
        description: "Hinterlege STRAVA_CLIENT_ID und STRAVA_CLIENT_SECRET in Supabase.",
        type: "warning",
      });
      return;
    }
    window.location.href = buildStravaOAuthUrl(stravaStatus.clientId);
  };

  const handleDisconnect = async () => {
    if (!window.confirm("Strava-Verknüpfung wirklich trennen?")) return;
    setBusy(true);
    await disconnectStrava();
    setBusy(false);
  };

  return (
    <div className="studio-card rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          {/* Crisp Strava-inspired Geometric Badge */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fc4c02] text-white shadow-xs">
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
            </svg>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-text-primary">Strava Auto-Post</h2>
              {stravaStatus.connected && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: "rgba(123, 226, 92, 0.2)",
                    color: "#3ca828",
                  }}
                >
                  <CheckCircle2 className="h-3 w-3" /> Verbunden
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              Poste deine abgeschlossenen PulseCoach-Workouts (inkl. Übungen, Sätze, Volumen &
              Cardio-Distanz) automatisch auf dein Strava-Profil.
            </p>
          </div>
        </div>

        {!isLocalOnly && (
          <div className="flex shrink-0 items-center gap-2">
            {stravaStatus.loading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Prüfe...
              </span>
            ) : stravaStatus.connected ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDisconnect()}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-4 py-2 text-xs font-semibold text-text-secondary transition hover:border-danger hover:text-danger disabled:opacity-50"
              >
                <Unlink className="h-3.5 w-3.5" /> Trennen
              </button>
            ) : (
              <button
                type="button"
                disabled={!stravaStatus.configured}
                onClick={handleConnect}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#fc4c02] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#e04300] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Mit Strava verbinden
              </button>
            )}
          </div>
        )}
      </div>

      {isLocalOnly && (
        <p className="mt-4 rounded-2xl border border-border bg-surface-elevated/60 px-4 py-3 text-xs text-text-secondary">
          Melde dich mit deinem Cloud-Konto an, um Strava zu verknüpfen.
        </p>
      )}

      {!isLocalOnly && !stravaStatus.loading && !stravaStatus.configured && (
        <div className="mt-4 rounded-2xl border border-warning/35 bg-warning/10 p-3.5 text-xs text-text-primary">
          <p className="font-bold">Strava API-Schlüssel fehlen noch</p>
          <p className="mt-1 text-text-secondary">
            Erstelle eine kostenlose App auf{" "}
            <a
              href="https://www.strava.com/settings/api"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#fc4c02] underline"
            >
              strava.com/settings/api
            </a>{" "}
            (Callback-Domain: <code className="rounded bg-surface px-1 py-0.5">pvpnoob27.github.io</code>) und hinterlege{" "}
            <code className="rounded bg-surface px-1 py-0.5">STRAVA_CLIENT_ID</code> sowie{" "}
            <code className="rounded bg-surface px-1 py-0.5">STRAVA_CLIENT_SECRET</code> in Supabase.
          </p>
        </div>
      )}

      {stravaStatus.connected && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {stravaStatus.athleteName && (
            <p className="text-xs text-text-secondary">
              Verknüpfter Account:{" "}
              <strong className="text-text-primary">{stravaStatus.athleteName}</strong>
            </p>
          )}

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-surface-elevated/60 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-text-primary">
                Workouts automatisch auf Strava posten
              </p>
              <p className="text-[11px] text-text-muted">
                Standardmäßig aktiv beim Abschließen eines Workouts (kann pro Einheit umgeschaltet
                werden).
              </p>
            </div>
            <input
              type="checkbox"
              checked={stravaStatus.autoPost}
              onChange={(e) => void setStravaAutoPost(e.target.checked)}
              className="h-4 w-4 accent-[#fc4c02]"
            />
          </label>
        </div>
      )}
    </div>
  );
}
