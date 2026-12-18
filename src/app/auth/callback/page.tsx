"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Anmeldung wird abgeschlossen...");

  useEffect(() => {
    const finishAuth = async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        router.replace("/");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setStatus("Anmeldung fehlgeschlagen. Weiterleitung...");
          setTimeout(() => router.replace("/auth"), 1200);
          return;
        }
      }

      router.replace("/");
    };

    void finishAuth();
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Activity className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold text-text-primary">{status}</p>
    </div>
  );
}
