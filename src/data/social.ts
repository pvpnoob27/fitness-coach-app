import type { FriendProfile, WorkoutPost } from "@/types";

export const DEMO_ATHLETES: FriendProfile[] = [
  {
    id: "demo-friend-lena",
    displayName: "Lena Kraft",
    username: "lena_lifts",
    goal: "kraft",
    bio: "Powerlifting & Beintraining 4×/Woche",
  },
  {
    id: "demo-friend-max",
    displayName: "Max Weber",
    username: "max_hypertrophy",
    goal: "muskelaufbau",
    bio: "Push/Pull/Legs · Fokus auf saubere Progression",
  },
  {
    id: "demo-friend-jonas",
    displayName: "Jonas Berg",
    username: "jonas_core",
    goal: "ausdauer",
    bio: "Hybrid Athlete & Calisthenics",
  },
];

export function createDemoFeedPosts(): WorkoutPost[] {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000).toISOString();

  return [
    {
      id: "demo-post-1",
      userId: "demo-friend-lena",
      authorName: "Lena Kraft",
      authorUsername: "lena_lifts",
      title: "Leg Day — Beinpresse 45° & Hip Thrust",
      caption: "Neuer Rekord beim Hip Thrust! Beine brennen komplett.",
      durationSeconds: 3420,
      totalVolume: 6480,
      totalSets: 14,
      prCount: 1,
      exercisesSummary: [
        { name: "Beinpresse 45° (Schräg)", muscleGroup: "beine", setsCount: 4, bestSet: "160 kg × 10" },
        { name: "Hip Thrust (Langhantel)", muscleGroup: "beine", setsCount: 4, bestSet: "120 kg × 8" },
        { name: "Beinbeuger sitzend (Maschine)", muscleGroup: "beine", setsCount: 3, bestSet: "55 kg × 12" },
      ],
      visibility: "friends",
      createdAt: hoursAgo(4),
      likesCount: 3,
      likedByMe: false,
      comments: [
        {
          id: "demo-c-1",
          postId: "demo-post-1",
          userId: "demo-friend-max",
          authorName: "Max Weber",
          content: "Starkes Volumen! 120 kg Hip Thrust ist brutal.",
          createdAt: hoursAgo(3),
        },
      ],
    },
    {
      id: "demo-post-2",
      userId: "demo-friend-max",
      authorName: "Max Weber",
      authorUsername: "max_hypertrophy",
      title: "Push Day — Bankdrücken & Butterfly Maschine",
      caption: "Sauberer Pump mit Butterfly am Ende und Trizeps am Kabel-Seil.",
      durationSeconds: 3100,
      totalVolume: 4820,
      totalSets: 15,
      prCount: 0,
      exercisesSummary: [
        { name: "Langhantel-Bankdrücken (Flachbank)", muscleGroup: "brust", setsCount: 4, bestSet: "85 kg × 8" },
        { name: "Butterfly / Pec Deck (Maschine)", muscleGroup: "brust", setsCount: 3, bestSet: "65 kg × 12" },
        { name: "Trizepsdrücken am Kabelzug (Seil)", muscleGroup: "arme", setsCount: 3, bestSet: "30 kg × 14" },
      ],
      visibility: "friends",
      createdAt: hoursAgo(19),
      likesCount: 2,
      likedByMe: false,
      comments: [],
    },
  ];
}
