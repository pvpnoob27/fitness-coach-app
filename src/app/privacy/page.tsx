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
          <h2 className="text-base font-bold text-text-primary">
            1. Allgemeine Hinweise & Datenminimierung
          </h2>
          <p>
            Diese Datenschutzerklärung informiert darüber, welche personenbezogenen Daten bei der
            Nutzung der Web-App <strong>PulseCoach</strong> gemäß DSGVO verarbeitet werden. Wir
            erheben nur die Daten, die für den Betrieb der App erforderlich sind: Pflichtangaben
            bei der Registrierung sind lediglich E-Mail-Adresse und Anzeigename. Alle weiteren
            Angaben (Körperdaten, Profilbild, Workout-Fotos, Freunde-Feed oder Strava) sind
            vollständig freiwillig.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            2. Gespeicherte Daten & Authentifizierung
          </h2>
          <p>
            Bei der Registrierung bzw. Anmeldung per E-Mail/Passwort, Google oder GitHub werden über
            unseren Backend-Dienst <strong>Supabase</strong> (EU-Region Frankfurt,{" "}
            <code>eu-central-1</code>) folgende Daten gespeichert: E-Mail-Adresse, Anzeigename,
            Benutzername, optionales Profilbild, Trainingsziele, freiwillige Körperdaten sowie
            deine geloggten Workouts, Trainingspläne, Streaks und optionale Workout-Fotos.
            Zugriffsrechte sind datenbankseitig über Row Level Security (RLS) abgesichert.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            3. Cookies & lokaler Speicher (kein Tracking)
          </h2>
          <p>
            PulseCoach verwendet <strong>keine Werbe-, Marketing- oder Analyse-Cookies</strong> und
            setzt keine Drittanbieter-Tracker (wie Google Analytics oder Meta Pixel) ein. Es wird
            ausschließlich technisch notwendiger Browser-Speicher (<code>localStorage</code>)
            genutzt, um deine aktive Login-Session, das gewählte Farbtheme und ungespeicherte
            Live-Workout-Entwürfe lokal zwischenzuspeichern (§ 25 Abs. 2 TDDDG).
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            4. Eingebundene Dienste & Hosting
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>GitHub Pages:</strong> Auslieferung der statischen Web-App (technische
              Server-Logfiles wie IP-Adresse und Zeitstempel zur Auslieferung).
            </li>
            <li>
              <strong>Supabase (EU-Frankfurt):</strong> Authentifizierung, Datenbank und
              Dateispeicher für Profil- und Workout-Fotos.
            </li>
            <li>
              <strong>Google Fonts:</strong> Laden der Schriftart <em>Plus Jakarta Sans</em> zur
              einheitlichen Darstellung.
            </li>
            <li>
              <strong>Optionale OAuth-Dienste (Google, GitHub, Strava):</strong> Nur wenn du aktiv
              einen Login per Google/GitHub nutzt oder deinen Strava-Account verbindest. Bei Strava
              werden OAuth-Tokens serverseitig gespeichert, um Workouts auf deinen Wunsch zu
              veröffentlichen; die Verbindung lässt sich jederzeit in den Einstellungen trennen.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            5. Deine Rechte, Export & Löschung
          </h2>
          <p>
            Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der
            Verarbeitung sowie Datenübertragbarkeit. Du kannst deine Trainingsdaten jederzeit unter{" "}
            <strong>Einstellungen → Daten & Import</strong> als CSV exportieren sowie einzelne
            Workouts, Beiträge oder Fotos direkt in der App löschen. Für eine vollständige
            Kontolöschung kannst du dich jederzeit über die Feedback-Funktion in den Einstellungen an
            den Betreiber wenden.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted">
          <span>Stand: Dezember 2026</span>
          <Link href="/terms" className="font-semibold text-text-primary hover:underline">
            Zu den Nutzungsbedingungen →
          </Link>
        </div>
      </article>
    </div>
  );
}
