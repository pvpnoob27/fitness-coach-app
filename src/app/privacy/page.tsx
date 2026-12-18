import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Zurück zu PulseCoach
      </Link>

      <article className="studio-card space-y-5 rounded-[28px] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="bg-brand-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-[#14181f]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-text-primary">Datenschutzerklärung</h1>
            <p className="text-xs text-text-muted">PulseCoach — Fitness-Coach Web-App</p>
          </div>
        </div>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">1. Allgemeine Hinweise</h2>
          <p>
            Diese Datenschutzerklärung informiert darüber, welche personenbezogenen Daten bei der
            Nutzung der Web-App <strong>PulseCoach</strong> verarbeitet werden. PulseCoach ist eine
            Fitness-Tracking-App zum Erfassen von Workouts, Trainingsplänen, Fortschritten und
            optionalem Teilen mit Freunden.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            2. Gespeicherte Daten & Authentifizierung
          </h2>
          <p>
            Bei der Registrierung bzw. Anmeldung per E-Mail/Passwort, Google oder GitHub werden über
            unseren Backend-Dienst <strong>Supabase</strong> (EU-Region Frankfurt) folgende Daten
            gespeichert: E-Mail-Adresse, Anzeigename, Benutzername, optionales Profilbild,
            Trainingsziele, freiwillige Körperdaten sowie deine geloggten Workouts, Trainingspläne,
            Streaks und optionale Workout-Fotos.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            3. Optionale Drittanbieter-Verknüpfungen (Strava, Google, GitHub)
          </h2>
          <p>
            Wenn du dich per Google oder GitHub anmeldest, nutzen wir ausschließlich die für die
            Anmeldung erforderlichen Basis-Profildaten (Name, E-Mail-Adresse). Wenn du freiwillig
            deinen Strava-Account verbindest, werden OAuth-Tokens serverseitig in Supabase
            gespeichert, um deine abgeschlossenen Workouts auf deinen Wunsch automatisch auf Strava
            zu veröffentlichen. Du kannst die Verbindung jederzeit in den Einstellungen trennen.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            4. Speicherdauer, Export & Löschung
          </h2>
          <p>
            Du kannst deine Trainingsdaten jederzeit unter{" "}
            <strong>Einstellungen → Daten & Import</strong> als CSV exportieren sowie einzelne
            Workouts, Beiträge oder Fotos direkt in der App löschen. Für eine vollständige
            Kontolöschung kannst du dich jederzeit über die Feedback-Funktion oder per E-Mail an den
            Betreiber wenden.
          </p>
        </section>
      </article>
    </div>
  );
}
