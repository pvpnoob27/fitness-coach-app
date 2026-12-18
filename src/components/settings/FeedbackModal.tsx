"use client";

import React, { useState } from "react";
import { Bug, Heart, Lightbulb, Loader2, Send, Star, X } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type FeedbackCategory = "idee" | "bug" | "lob";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{
  id: FeedbackCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "idee", label: "Idee / Feature", icon: Lightbulb },
  { id: "bug", label: "Bug melden", icon: Bug },
  { id: "lob", label: "Lob / Meinung", icon: Heart },
];

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const { user, pushToast } = useApp();
  const [category, setCategory] = useState<FeedbackCategory>("idee");
  const [rating, setRating] = useState<number | null>(5);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = message.trim();
    if (!clean) {
      pushToast({ title: "Bitte schreibe kurz dein Feedback", type: "warning" });
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user || user.id.startsWith("local-")) {
      pushToast({
        title: "Anmeldung erforderlich",
        description: "Bitte melde dich an, um Feedback zu senden.",
        type: "warning",
      });
      return;
    }

    setSending(true);
    const { error } = await supabase.from("app_feedback").insert({
      user_id: user.id,
      author_name: user.displayName,
      author_username: user.username ?? null,
      category,
      rating,
      message: clean,
    });
    setSending(false);

    if (error) {
      pushToast({
        title: "Senden fehlgeschlagen",
        description: error.message,
        type: "warning",
      });
      return;
    }

    setMessage("");
    setRating(5);
    setCategory("idee");
    onClose();
    pushToast({
      title: "Danke für dein Feedback!",
      description: "Deine Nachricht wurde direkt an das Admin-Team gesendet.",
      type: "success",
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="studio-card w-full max-w-md rounded-[28px] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-text-primary">Feedback geben</h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Deine Meinung hilft, PulseCoach besser zu machen — nur für Admins sichtbar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-muted hover:text-text-primary"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Category Pills */}
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 text-[11px] font-bold transition ${
                    active
                      ? "border-accent bg-accent text-accent-foreground shadow-xs"
                      : "border-border bg-surface-elevated text-text-secondary hover:border-accent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Optional Star Rating */}
          <div>
            <p className="mb-1.5 text-xs font-semibold text-text-secondary">
              Wie gefällt dir PulseCoach aktuell? (optional)
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = rating !== null && star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating((prev) => (prev === star ? null : star))}
                    className="rounded-lg p-1 transition hover:scale-110"
                    aria-label={`${star} Sterne`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        filled
                          ? "fill-[#f3c86b] text-[#f3c86b]"
                          : "text-text-muted/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Deine Nachricht
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Was wünschst du dir, was funktioniert gut oder was sollen wir verbessern?"
              className="w-full rounded-2xl border border-border bg-surface-elevated p-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-50"
            >
              {sending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sendet...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" /> Absenden
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
