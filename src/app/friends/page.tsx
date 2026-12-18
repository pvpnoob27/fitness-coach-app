"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Clock,
  Dumbbell,
  Heart,
  LogIn,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Share2,
  Trash2,
  Trophy,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { FriendProfile, WorkoutPost } from "@/types";
import {
  GOAL_LABELS,
  MUSCLE_GROUP_LABELS,
  formatDuration,
  formatShortDate,
  formatVolume,
} from "@/lib/format";
import {
  compressWorkoutPhoto,
  uploadWorkoutPhoto,
  type CompressedPhoto,
} from "@/lib/workoutPhoto";

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "gerade eben";
  if (mins < 60) return `vor ${mins} Min.`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `vor ${hrs} Std.`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `vor ${days} Tag${days === 1 ? "" : "en"}`;
  return formatShortDate(iso);
}

export default function FriendsPage() {
  const {
    user,
    workouts,
    friendships,
    feedPosts,
    socialLoading,
    refreshSocial,
    searchUsers,
    sendFriendRequest,
    respondFriendRequest,
    removeFriend,
    createWorkoutPost,
    toggleLikePost,
    addPostComment,
    deleteWorkoutPost,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<"feed" | "friends">("feed");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FriendProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string>("");
  const [shareCaption, setShareCaption] = useState("");
  const [shareVisibility, setShareVisibility] = useState<"friends" | "public">("friends");
  const [sharePhoto, setSharePhoto] = useState<CompressedPhoto | null>(null);
  const [sharingPost, setSharingPost] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const sharePhotoInputRef = useRef<HTMLInputElement | null>(null);

  const unit = user?.weightUnit ?? "kg";

  if (!user) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
        <Users className="mx-auto h-10 w-10 text-text-muted" />
        <h1 className="mt-3 text-lg font-bold text-text-primary">Freunde & Workout-Feed</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Melde dich an, um Freunde hinzuzufügen und Workouts als Beiträge zu teilen.
        </p>
        <Link
          href="/auth"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
        >
          <LogIn className="h-4 w-4" /> Jetzt anmelden
        </Link>
      </div>
    );
  }

  const acceptedFriends = friendships.filter((f) => f.status === "accepted");
  const incomingRequests = friendships.filter(
    (f) => f.status === "pending" && f.addresseeId === user.id
  );
  const outgoingRequests = friendships.filter(
    (f) => f.status === "pending" && f.requesterId === user.id
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    const results = await searchUsers(searchQuery);
    setSearchResults(results);
    setSearching(false);
  };

  const handleSharePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressWorkoutPhoto(file);
      setSharePhoto(compressed);
    } catch (err) {
      pushToast({
        title: "Foto konnte nicht geladen werden",
        description: err instanceof Error ? err.message : "Ungültiges Bild",
        type: "warning",
      });
    } finally {
      e.target.value = "";
    }
  };

  const handleShareWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = workouts.find((w) => w.id === selectedWorkoutId) ?? workouts[0];
    if (!target) return;
    setSharingPost(true);
    let photoUrl: string | null = null;
    if (sharePhoto) {
      try {
        photoUrl = await uploadWorkoutPhoto(user.id, sharePhoto);
      } catch (err) {
        pushToast({
          title: "Foto-Upload fehlgeschlagen",
          description: err instanceof Error ? err.message : "Beitrag wird ohne Foto geteilt.",
          type: "warning",
        });
      }
    }
    await createWorkoutPost(target, shareCaption, shareVisibility, photoUrl);
    setShareCaption("");
    setSharePhoto(null);
    setSharingPost(false);
    setShareOpen(false);
    pushToast({
      title: "Beitrag veröffentlicht!",
      description: `${target.title} ist jetzt im Feed sichtbar.`,
      type: "success",
    });
  };

  const handleCommentSubmit = async (postId: string) => {
    const text = commentDrafts[postId]?.trim();
    if (!text) return;
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    await addPostComment(postId, text);
  };

  const getRelationStatus = (targetId: string) => {
    const match = friendships.find((f) => f.otherUser.id === targetId);
    if (!match) return "none";
    if (match.status === "accepted") return "friend";
    if (match.requesterId === user.id) return "outgoing";
    return "incoming";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Freunde & Feed</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Dein Handle: <strong className="text-accent">@{user.username ?? "athlet"}</strong> ·{" "}
            {acceptedFriends.length} Freund{acceptedFriends.length === 1 ? "" : "e"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshSocial()}
            disabled={socialLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-secondary transition hover:border-accent hover:text-text-primary"
            title="Aktualisieren"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${socialLoading ? "animate-spin" : ""}`} />
            Aktualisieren
          </button>

          {workouts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedWorkoutId(workouts[0].id);
                setShareOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong"
            >
              <Share2 className="h-3.5 w-3.5" /> Workout posten
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-2 rounded-2xl border border-border bg-surface p-1.5">
        <button
          type="button"
          onClick={() => setTab("feed")}
          className={`rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "feed"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Workout-Feed ({feedPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("friends")}
          className={`relative rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "friends"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Freunde & Suchen ({acceptedFriends.length})
          {incomingRequests.length > 0 && (
            <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">
              {incomingRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* Share Past Workout Composer */}
      {shareOpen && workouts.length > 0 && (
        <form
          onSubmit={handleShareWorkout}
          className="space-y-3 rounded-3xl border border-accent/40 bg-surface p-5 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-text-primary">Workout als Beitrag teilen</h2>
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              className="rounded-lg p-1 text-text-muted hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={selectedWorkoutId}
              onChange={(e) => setSelectedWorkoutId(e.target.value)}
              className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-2"
            >
              {workouts.slice(0, 10).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title} ({formatShortDate(w.completedAt)} · {w.totalSets} Sätze)
                </option>
              ))}
            </select>
            <select
              value={shareVisibility}
              onChange={(e) => setShareVisibility(e.target.value as "friends" | "public")}
              className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            >
              <option value="friends">Nur Freunde</option>
              <option value="public">Öffentlich</option>
            </select>
          </div>

          <input
            type="text"
            value={shareCaption}
            onChange={(e) => setShareCaption(e.target.value)}
            placeholder="Schreibe einen kurzen Kommentar zu deiner Einheit..."
            className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-text-primary outline-none focus:border-accent"
          />

          <input
            ref={sharePhotoInputRef}
            type="file"
            accept="image/*"
            onChange={handleSharePhotoPick}
            className="hidden"
          />
          {sharePhoto && (
            <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-elevated">
              <img
                src={sharePhoto.previewDataUrl}
                alt="Beitragsfoto Vorschau"
                className="max-h-56 w-full object-cover"
              />
              <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                  ~{sharePhoto.sizeKb} KB
                </span>
                <button
                  type="button"
                  onClick={() => setSharePhoto(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-danger"
                >
                  <X className="h-3.5 w-3.5" /> Entfernen
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => sharePhotoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-text-primary hover:border-accent"
            >
              <Camera className="h-3.5 w-3.5 text-accent" />
              {sharePhoto ? "Foto ändern" : "Foto anhängen"}
            </button>
            <button
              type="submit"
              disabled={sharingPost}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground hover:bg-accent-strong disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sharingPost ? "Lädt hoch..." : "Beitrag veröffentlichen"}
            </button>
          </div>
        </form>
      )}

      {/* ===================== TAB 1: WORKOUT FEED ===================== */}
      {tab === "feed" && (
        <div className="space-y-4">
          {feedPosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
              <Dumbbell className="mx-auto h-10 w-10 text-text-muted" />
              <p className="mt-3 text-base font-bold text-text-primary">Noch keine Beiträge im Feed</p>
              <p className="mt-1 text-sm text-text-secondary">
                Füge Freunde hinzu oder teile dein nächstes Workout direkt beim Abschließen.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab("friends")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Freunde finden
                </button>
                <Link
                  href="/workout"
                  className="rounded-xl border border-border bg-surface-elevated px-4 py-2 text-xs font-semibold text-text-primary"
                >
                  Workout starten
                </Link>
              </div>
            </div>
          ) : (
            feedPosts.map((post: WorkoutPost) => {
              const commentsVisible = Boolean(openComments[post.id]);
              const isOwn = post.userId === user.id;

              return (
                <article
                  key={post.id}
                  className="rounded-3xl border border-border bg-surface p-5 transition hover:border-accent/35"
                >
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={post.authorName}
                        avatarUrl={post.userId === user.id ? user.avatarUrl : post.authorAvatarUrl}
                        size="md"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-text-primary">
                            {post.authorName}
                          </span>
                          {post.authorUsername && (
                            <span className="text-xs text-text-muted">@{post.authorUsername}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-text-muted">
                          {formatRelativeTime(post.createdAt)} ·{" "}
                          {post.visibility === "public" ? "Öffentlich" : "Freunde"}
                        </p>
                      </div>
                    </div>

                    {isOwn && (
                      <button
                        type="button"
                        onClick={() => void deleteWorkoutPost(post.id)}
                        className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger"
                        title="Beitrag löschen"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Post Title & Caption */}
                  <div className="mt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary sm:text-lg">
                        {post.title}
                      </h3>
                      {post.prCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning/20 px-2.5 py-0.5 text-[11px] font-bold text-warning">
                          <Trophy className="h-3 w-3" /> {post.prCount} PR
                          {post.prCount > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    {post.caption && (
                      <p className="mt-1.5 text-sm text-text-secondary">{post.caption}</p>
                    )}
                  </div>

                  {/* Attached Workout Photo */}
                  {post.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(post.photoUrl ?? null)}
                      className="mt-3 block w-full overflow-hidden rounded-2xl border border-border bg-surface-elevated focus:outline-none"
                    >
                      <img
                        src={post.photoUrl}
                        alt={`Foto zu ${post.title}`}
                        loading="lazy"
                        className="max-h-[420px] w-full object-cover transition duration-300 hover:scale-[1.01]"
                      />
                    </button>
                  )}

                  {/* Workout KPI Strip */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-surface-elevated p-3 text-center">
                    <div>
                      <p className="flex items-center justify-center gap-1 text-[11px] text-text-muted">
                        <Clock className="h-3 w-3" /> Dauer
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-text-primary">
                        {formatDuration(post.durationSeconds)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-text-muted">Sätze</p>
                      <p className="mt-0.5 text-sm font-bold text-text-primary">{post.totalSets}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-text-muted">Volumen</p>
                      <p className="mt-0.5 text-sm font-bold text-accent">
                        {formatVolume(post.totalVolume, unit)}
                      </p>
                    </div>
                  </div>

                  {/* Exercises Highlights */}
                  {post.exercisesSummary.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {post.exercisesSummary.map((ex, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-surface-elevated/40 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-text-primary">{ex.name}</span>
                            <span className="ml-2 text-[11px] text-text-muted">
                              {MUSCLE_GROUP_LABELS[ex.muscleGroup]}
                            </span>
                          </div>
                          <span className="shrink-0 font-semibold tabular-nums text-text-secondary">
                            {ex.setsCount}× · {ex.bestSet}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Like & Comment Footer */}
                  <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => void toggleLikePost(post.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        post.likedByMe
                          ? "bg-danger/15 text-danger"
                          : "bg-surface-elevated text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${post.likedByMe ? "fill-current" : ""}`} />
                      {post.likesCount} Kudos
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text-secondary transition hover:text-text-primary"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {post.comments.length} Kommentar{post.comments.length === 1 ? "" : "e"}
                    </button>
                  </div>

                  {/* Comments Drawer */}
                  {commentsVisible && (
                    <div className="mt-3 space-y-2.5 border-t border-border/60 pt-3">
                      {post.comments.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl bg-surface-elevated/70 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-text-primary">{c.authorName}</span>
                            <span className="text-[10px] text-text-muted">
                              {formatRelativeTime(c.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-text-secondary">{c.content}</p>
                        </div>
                      ))}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentDrafts[post.id] ?? ""}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void handleCommentSubmit(post.id);
                            }
                          }}
                          placeholder="Kommentar schreiben..."
                          className="flex-1 rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                        />
                        <button
                          type="button"
                          onClick={() => void handleCommentSubmit(post.id)}
                          className="inline-flex items-center justify-center rounded-xl bg-accent px-3 py-2 text-accent-foreground hover:bg-accent-strong"
                          aria-label="Senden"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* ===================== TAB 2: FRIENDS & SEARCH ===================== */}
      {tab === "friends" && (
        <div className="space-y-6">
          {/* Search Athletes */}
          <section className="rounded-3xl border border-border bg-surface p-5">
            <h2 className="text-base font-bold text-text-primary">Freunde suchen & adden</h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Suche nach dem Namen oder @Benutzernamen eines anderen PulseCoach-Athleten.
            </p>

            <form onSubmit={handleSearch} className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Name oder @username suchen..."
                  className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-4 pl-10 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-accent-foreground hover:bg-accent-strong disabled:opacity-50"
              >
                {searching ? "Sucht..." : "Suchen"}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="mt-4 space-y-2">
                {searchResults.map((person) => {
                  const rel = getRelationStatus(person.id);
                  return (
                    <div
                      key={person.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/60 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar name={person.displayName} avatarUrl={person.avatarUrl} size="sm" />
                        <div>
                          <p className="text-sm font-bold text-text-primary">
                            {person.displayName}
                          </p>
                          <p className="text-xs text-text-muted">
                            @{person.username} · {GOAL_LABELS[person.goal]}
                          </p>
                        </div>
                      </div>

                      {rel === "friend" ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
                          <UserCheck className="h-3.5 w-3.5" /> Befreundet
                        </span>
                      ) : rel === "outgoing" ? (
                        <span className="rounded-xl bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted">
                          Angefragt
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void sendFriendRequest(person)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground hover:bg-accent-strong"
                        >
                          <UserPlus className="h-3.5 w-3.5" /> Adden
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Incoming Requests */}
          {incomingRequests.length > 0 && (
            <section className="rounded-3xl border border-accent/40 bg-surface p-5">
              <h2 className="mb-3 text-base font-bold text-text-primary">
                Offene Freundschaftsanfragen ({incomingRequests.length})
              </h2>
              <div className="space-y-2.5">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/60 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={req.otherUser.displayName}
                        avatarUrl={req.otherUser.avatarUrl}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-bold text-text-primary">
                          {req.otherUser.displayName}
                        </p>
                        <p className="text-xs text-text-muted">@{req.otherUser.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void respondFriendRequest(req.id, true)}
                        className="inline-flex items-center gap-1 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground"
                      >
                        <Check className="h-3.5 w-3.5" /> Annehmen
                      </button>
                      <button
                        type="button"
                        onClick={() => void respondFriendRequest(req.id, false)}
                        className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary hover:text-danger"
                      >
                        <X className="h-3.5 w-3.5" /> Ablehnen
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Outgoing Requests */}
          {outgoingRequests.length > 0 && (
            <section className="rounded-3xl border border-border bg-surface p-5">
              <h2 className="mb-3 text-sm font-bold text-text-secondary">
                Gesendete Anfragen ({outgoingRequests.length})
              </h2>
              <div className="space-y-2">
                {outgoingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-2xl bg-surface-elevated/60 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-text-primary">
                      {req.otherUser.displayName}{" "}
                      <span className="text-text-muted">@{req.otherUser.username}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void removeFriend(req.id)}
                      className="text-text-muted hover:text-danger"
                    >
                      Zurückziehen
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Accepted Friends List */}
          <section className="rounded-3xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-base font-bold text-text-primary">
              Deine Freunde ({acceptedFriends.length})
            </h2>
            {acceptedFriends.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-text-secondary">
                Du hast noch keine Freunde hinzugefügt. Nutze die Suche oben, um andere Athleten zu
                finden!
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {acceptedFriends.map((fs) => (
                  <div
                    key={fs.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/50 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar
                        name={fs.otherUser.displayName}
                        avatarUrl={fs.otherUser.avatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-text-primary">
                          {fs.otherUser.displayName}
                        </p>
                        <p className="truncate text-xs text-text-muted">
                          @{fs.otherUser.username} · {GOAL_LABELS[fs.otherUser.goal]}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeFriend(fs.id)}
                      className="rounded-lg p-2 text-text-muted hover:bg-danger/10 hover:text-danger"
                      title="Freund entfernen"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Fullscreen Photo Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Workout-Foto Vollbild"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
