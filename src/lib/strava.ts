import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { WeightUnit, WorkoutSession } from "@/types";

export interface StravaStatus {
  configured: boolean;
  clientId: string | null;
  connected: boolean;
  athleteName: string | null;
  autoPost: boolean;
  connectedAt?: string | null;
  loading: boolean;
}

export const INITIAL_STRAVA_STATUS: StravaStatus = {
  configured: false,
  clientId: null,
  connected: false,
  athleteName: null,
  autoPost: true,
  connectedAt: null,
  loading: false,
};

export function buildStravaOAuthUrl(clientId: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const redirectUri = `${window.location.origin}${basePath}/strava/callback/`;
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    approval_prompt: "auto",
    scope: "read,activity:write",
  });
  return `https://www.strava.com/oauth/authorize?${params.toString()}`;
}

export async function fetchStravaStatus(): Promise<StravaStatus> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ...INITIAL_STRAVA_STATUS };

  const { data, error } = await supabase.functions.invoke("strava-connect", {
    body: { action: "status" },
  });

  if (error || !data) {
    return { ...INITIAL_STRAVA_STATUS };
  }

  return {
    configured: Boolean(data.configured),
    clientId: data.clientId ?? null,
    connected: Boolean(data.connected),
    athleteName: data.athleteName ?? null,
    autoPost: data.autoPost !== false,
    connectedAt: data.connectedAt ?? null,
    loading: false,
  };
}

export async function exchangeStravaCode(
  code: string
): Promise<{ ok: boolean; athleteName?: string; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, error: "Supabase nicht konfiguriert." };

  const { data, error } = await supabase.functions.invoke("strava-connect", {
    body: { action: "exchange", code },
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  if (data?.error) {
    return { ok: false, error: String(data.error) };
  }
  return { ok: true, athleteName: data?.athleteName ?? undefined };
}

export async function updateStravaAutoPostSetting(autoPost: boolean): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const { error } = await supabase.functions.invoke("strava-connect", {
    body: { action: "settings", autoPost },
  });
  return !error;
}

export async function disconnectStravaAccount(): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const { error } = await supabase.functions.invoke("strava-connect", {
    body: { action: "disconnect" },
  });
  return !error;
}

export async function publishSessionToStrava(
  session: WorkoutSession,
  unit: WeightUnit
): Promise<{
  ok: boolean;
  stravaActivityId?: number;
  stravaUrl?: string;
  alreadyPublished?: boolean;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, error: "Supabase nicht konfiguriert." };

  const { data, error } = await supabase.functions.invoke("strava-publish", {
    body: {
      workoutId: session.id,
      title: session.title,
      startedAt: session.startedAt,
      durationSeconds: session.durationSeconds,
      totalVolume: session.totalVolume,
      totalSets: session.totalSets,
      notes: session.notes,
      exercises: session.exercises,
      unit,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data?.ok) {
    return { ok: false, error: data?.error ?? "Strava-Upload fehlgeschlagen." };
  }
  return {
    ok: true,
    stravaActivityId: Number(data.stravaActivityId),
    stravaUrl: data.stravaUrl,
    alreadyPublished: Boolean(data.alreadyPublished),
  };
}
