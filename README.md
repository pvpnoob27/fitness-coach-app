# PulseCoach — Moderne Fitness-Coach Web-App

**PulseCoach** ist eine vollständige, Mobile-First **Fitness-Coach Web-App** für Krafttraining, Cardio, Trainingspläne, Fortschritts-Analysen und gemeinsames Trainieren mit Freunden — entwickelt mit **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** und **Supabase** (Cloud-Sync, Auth & Storage).

> **Live-App öffnen:** [https://pvpnoob27.github.io/fitness-coach-app/](https://pvpnoob27.github.io/fitness-coach-app/)

---

## Features im Überblick

### 1. Live-Workout-Logger & Trainingspläne
- **Flexibles Training:** Starte ein freies Workout oder wähle aus vordefinierten & eigenen Trainingsplänen (Pläne lassen sich jederzeit erstellen, bearbeiten, löschen und wiederherstellen).
- **Satz-Typen:** Markiere einzelne Sätze per Tipp als **Normal**, **Warm-up (`W`)**, **Supersatz (`S`)**, **Dropsatz (`D`)** oder **Failure (`F`)** — inklusive Gewicht (`kg`/`lbs`), Wiederholungen, RPE und automatischer PR-Erkennung.
- **Kraft- & Cardio-Modus:** Logge sowohl klassisches Krafttraining (`kg × Wdh.`) als auch **Cardio & Sport** (`Distanz in km` & `Zeit in Minuten`).
- **Übungs-Notizen:** Speichere Notizen pro Übung (z. B. Sitzhöhe, Griff oder Technik-Hinweise) — deine letzte Notiz wird beim nächsten Training automatisch eingeblendet.
- **Integrierter Rest-Timer:** Startet auf Wunsch automatisch nach jedem abgehakten Satz (anpassbare Pausenzeiten wie `60s`, `90s`, `120s`, `180s` mit akustischem Signal).

### 2. Übungsbibliothek mit Muskel-Anatomie (108+ Übungen)
- Über **108 vordefinierte Übungen** aus allen Kategorien (*Brust, Rücken, Beine, Schultern, Arme, Core, Ganzkörper* sowie *Cardio & Sport*), inkl. Varianten wie Kabelzug (Seil/Stange), Maschinen- & Freihantel-Übungen.
- **Filter & Suche:** Filtern nach Muskelgruppe, Equipment und Freitextsuche.
- **SVG-Anatomie-Highlighter:** Zeigt primäre & sekundäre Muskelgruppen in Vorder- und Rückansicht passend zum aktuellen Theme.
- **Eigene Übungen:** Lege jederzeit eigene Übungen an.

### 3. 7-Stufen-Streak-System, Verlauf & Fortschritts-Charts
- **7 dynamische Vektor-Streak-Stufen:** Dein Streak-Emblem entwickelt sich mit deiner Serie weiter — vom *Zerbrochenen Streichholz (0)* über *Entzündetes Streichholz (1+)*, *Brennende Fackel (3+)*, *Lagerfeuer (6+)*, *Blitz-Flamme (10+)* und *Phönix-Flamme (15+)* bis zur *Gekrönten Supernova (25+)*.
- **Wochenziel- oder Tages-Modus:** Konfigurierbares Wochenziel (z. B. 3× pro Woche, damit Ruhetage deine Streak nicht zerstören) oder tägliche Streak + GitHub-artige **Aktivitäts-Heatmap**.
- **Fortschritts-Charts & 1RM-Verlauf:** Interaktive Kurven pro Übung für **geschätztes 1RM**, **Maximalgewicht**, **Satz-Volumen** sowie **Distanz & Dauer** bei Cardio.

### 4. Freunde-System & Workout-Feed mit Fotos
- **Freunde hinzufügen:** Suche andere Nutzer über Namen oder `@benutzername` und sende/bestätige Freundschaftsanfragen.
- **Workout-Beiträge & Fotos:** Teile abgeschlossene oder vergangene Workouts direkt im Feed, hänge optional ein **Workout-Foto** an (wird vor dem Upload automatisch auf max. 1080 px / ~150 KB komprimiert und im Supabase Storage gespeichert), gib Kudos und schreibe Kommentare.

### 5. Strava Auto-Post, CSV-Import & Backup-Export
- **Strava Auto-Post:** Verknüpfe deinen Strava-Account unter **Einstellungen → Daten & Import** („Mit Strava verbinden“). Abgeschlossene Workouts werden auf Wunsch automatisch mit Titel, Sportart (`WeightTraining`, `Run`, `Swim`, `Ride`, …), Dauer, Übungen, Volumen & Cardio-Distanz auf Strava gepostet — oder per 1-Klick aus dem Verlauf nachgepostet (sichere OAuth- & Token-Verwaltung über Supabase Edge Functions).
- **Daten aus anderen Fitness-Apps importieren:** Unter **Einstellungen → Daten & Import** kannst du bestehende Trainings-Exporte (`.csv`, z. B. Liftoff, Strong, Hevy) inklusive automatischer `lbs → kg`-Erkennung, Übungs-Mapping, Notizen, Cardio-Werten und Duplikatschutz importieren.
- **CSV-Backup-Export:** Exportiere deine komplette Trainingshistorie jederzeit wieder als CSV-Datei (kompatibel mit Excel, Apple Numbers & Re-Import).

### 6. Studio Light & Dark Mode, Feedback & Admin-Dashboard
- **Modernes Studio-Design:** Sofortiges Umschalten zwischen **Studio Light** und **Studio Dark** per 1-Klick-Button oben rechts im Header, plus zwei weitere Themes (**Cyber Synth**, **Forest Focus**) unter **Einstellungen → Design & Themes**.
- **Nutzer-Feedback:** Über den Button **„Feedback geben“** in den Einstellungen können Nutzer jederzeit Ideen, Bugs oder Lob (inkl. optionaler 1–5-Sterne-Bewertung) absenden — per Row Level Security nur für Admins lesbar.
- **Admin-Dashboard:** Serverseitig abgesicherter **Admin**-Tab in den Einstellungen (exklusiv für Admin-Accounts) mit Plattform-Statistiken, Nutzerverwaltung (Entfernen, Rollen, Streak-Schutz, Workout-Reset), Feed-Moderation und Feedback-Postfach.

---

## App auf dem Handy installieren (PWA)

PulseCoach lässt sich direkt aus dem Browser wie eine native App auf dem Homescreen installieren — ganz ohne App Store:

### iPhone / iPad (Safari)
1. Öffne [https://pvpnoob27.github.io/fitness-coach-app/](https://pvpnoob27.github.io/fitness-coach-app/) in **Safari**.
2. Tippe unten in der Leiste auf das **Teilen-Symbol** (Quadrat mit Pfeil nach oben).
3. Scrolle nach unten und wähle **„Zum Home-Bildschirm“**.
4. Tippe oben rechts auf **„Hinzufügen“** — PulseCoach erscheint jetzt mit eigenem App-Icon auf deinem Homescreen und startet im Vollbildmodus.

### Android (Chrome)
1. Öffne [https://pvpnoob27.github.io/fitness-coach-app/](https://pvpnoob27.github.io/fitness-coach-app/) in **Chrome**.
2. Tippe oben rechts auf das **Dreipunkt-Menü (`⋮`)**.
3. Wähle **„App installieren“** bzw. **„Zum Startbildschirm hinzufügen“** und bestätige.

### Desktop (Chrome / Edge / Safari)
- Öffne die URL im Browser und klicke in der Adressleiste auf das **Installieren-Symbol** (bzw. unter macOS Safari auf *Ablage → Zum Dock hinzufügen*).

---

## Konto erstellen & Anmelden

1. Öffne die App und klicke oben rechts auf **„Login“** (oder öffne direkt `/auth`).
2. Wechsle auf **„Registrieren“**, gib deinen **Anzeigenamen**, deine **E-Mail-Adresse** und ein **Passwort** (mind. 6 Zeichen) ein.
3. Bestätige ggf. die E-Mail-Verifizierung (falls im Supabase-Projekt aktiviert) und melde dich an.
4. Unter **Einstellungen → Konto & Profil** kannst du anschließend dein **Profilbild**, deinen **`@benutzernamen`** (für die Freundessuche) und deine **Bio** festlegen.
5. Alle Workouts, Trainingspläne, Streaks, Theme-Einstellungen und Fotos werden automatisch in deinem Supabase-Konto gespeichert und über alle Geräte synchronisiert.

---

## Lokale Entwicklung & Setup (für Entwickler)

### Tech-Stack
- **Frontend:** Next.js 15 (App Router, Static Export für GitHub Pages), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Plus Jakarta Sans
- **Backend, Auth & Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`, Postgres mit RLS, Storage-Bucket `workout-photos`) + `localStorage`-Fallback

### Installation & Start

1. **Repository klonen & Abhängigkeiten installieren:**
   ```bash
   git clone https://github.com/pvpnoob27/fitness-coach-app.git
   cd fitness-coach-app
   npm install
   ```

2. **Umgebungsvariablen anlegen** (ohne `.env.local` läuft die App im lokalen Demo-/Offline-Modus):
   ```bash
   cp .env.example .env.local
   ```
   Trage in `.env.local` deine Supabase-Werte ein:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<dein-projekt>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<dein-publishable-oder-anon-key>
   ```

3. **Datenbank-Schema & Edge Functions in Supabase einspielen:**
   - Führe [`supabase/schema.sql`](./supabase/schema.sql) im Supabase SQL-Editor aus (legt Tabellen, Indizes, Trigger & Row Level Security an).
   - Für den Foto-Upload wird der öffentliche Storage-Bucket `workout-photos` (max. 1 MB, Bild-MIME-Typen) mit eigenen Ordner-Policies verwendet.
   - Für **Strava Auto-Post** werden die Edge Functions `strava-connect` & `strava-publish` sowie die beiden Edge-Function-Secrets `STRAVA_CLIENT_ID` und `STRAVA_CLIENT_SECRET` im Supabase-Dashboard benötigt (Callback-Domain bei Strava: `pvpnoob27.github.io`).

4. **Dev-Server starten:**
   ```bash
   npm run dev
   ```
   Die App läuft anschließend unter [http://localhost:3000](http://localhost:3000).

5. **Production-Build & GitHub Pages Deploy:**
   ```bash
   npm run typecheck
   GITHUB_PAGES=true npm run build
   ```
   Pushes auf `main` deployen automatisch über `.github/workflows/deploy-pages.yml` auf GitHub Pages.
