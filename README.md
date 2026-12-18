# PulseCoach — Fitness-Coach Web-App

Eine vollständige, moderne **Fitness-Coach Web-App** gebaut mit **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** und **Supabase** (inkl. lokalem Persistenz-Fallback für sofortige Nutzung ohne Backend-Setup).

## Features

- **Benutzerkonten & Profile:** Registrierung, Login & Logout (E-Mail/Passwort + OAuth-Vorbereitung für Google/GitHub), Trainingsziele, Körperdaten, Gewichtseinheit (`kg`/`lbs`) und benutzerbezogene Daten.
- **Umfangreiche Übungsbibliothek (48+ Übungen):** Kraft- & Bodyweight-Übungen über alle 7 Muskelgruppen (*Brust, Rücken, Beine, Schultern, Arme, Core, Ganzkörper*), Filter nach Muskelgruppe & Equipment, Echtzeit-Suche, **interaktive SVG-Anatomie-Highlighter** (Vorder- & Rückansicht) und Erstellen eigener Übungen.
- **Live-Workout-Logger & Rest-Timer:** Workouts frei zusammenstellen oder aus Trainingsplänen starten, Sets mit Gewicht, Reps, RPE & Abschluss-Haken loggen, automatischer/manueller Pausen-Timer (`60s` / `90s` / `120s` / individuell) mit Web-Audio-Signal sowie direkte Anzeige der letzten Leistung („Letztes Mal: 3×10 @ 60 kg“).
- **Streak-System & Aktivitäts-Heatmap:** Wöchentliche Ziel-Streak (z. B. 3×/Woche, damit Ruhetage die Streak nicht brechen) oder tägliche Streak, aktueller & längster Rekord sowie GitHub-artige Aktivitäts-Heatmap.
- **Multi-Theme-System (4 Themes):** **Dark Carbon**, **Clean Light**, **Cyber Synth** und **Forest Focus** — realisiert über CSS-Variablen in Tailwind, sodass alle Komponenten, Charts und Muskel-SVGs nahtlos reagieren.

## Tech-Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) + `localStorage`-Fallback

## Lokales Setup

1. **Abhängigkeiten installieren:**
   ```bash
   npm install
   ```

2. **Umgebungsvariablen konfigurieren (optional — ohne `.env.local` läuft die App im lokalen Demo-/Offline-Modus):**
   ```bash
   cp .env.example .env.local
   ```
   Trage anschließend `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY` aus deinem Supabase-Projekt ein.

3. **Supabase Datenbank-Schema einspielen:**
   - Öffne den **SQL Editor** in deinem Supabase-Dashboard.
   - Führe das vollständige Schema aus [`supabase/schema.sql`](./supabase/schema.sql) aus.
   - Optional: Aktiviere unter *Authentication → Providers* Google oder GitHub OAuth und hinterlege `http://localhost:3000/auth/callback` als Redirect-URL.

4. **Entwicklungsserver starten:**
   ```bash
   npm run dev
   ```
   Öffne [http://localhost:3000](http://localhost:3000) im Browser.

## Projektstruktur

```text
src/
├── app/                    # Next.js App Router Seiten (Dashboard, Workout, Übungen, Verlauf, Profil, Auth)
├── components/
│   ├── layout/             # AppShell, Sidebar (Desktop), BottomNav (Mobile), ToastContainer
│   ├── theme/              # ThemeSwitcher & Theme-Vorschau
│   ├── exercises/          # AnatomySvg (Front/Back Muskel-Highlighter), ExerciseCard, CustomExerciseModal
│   ├── workout/            # LiveWorkoutLogger, RestTimer (mit Web Audio), WorkoutPlans
│   └── dashboard/          # StreakCard, ActivityHeatmap, WeeklyOverview
├── context/                # AppProvider (Auth, Theme, Workouts, Übungen, Pläne, Toasts, Supabase + LocalStorage)
├── data/                   # 48+ vordefinierte Übungen & Starter-Trainingspläne
├── lib/                    # Supabase Client/Server, Streak-Berechnung, Formatierung, Audio-Signal
└── types/                  # TypeScript-Typen für User, Exercises, Workouts, Themes, Streaks
supabase/
└── schema.sql              # Postgres-Tabellen, Indizes, Trigger & Row Level Security (RLS)
```
