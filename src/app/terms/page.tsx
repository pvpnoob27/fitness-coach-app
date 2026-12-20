import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, FileText } from "lucide-react";

export default function TermsPage() {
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
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-text-primary">Nutzungsbedingungen</h1>
            <p className="text-xs text-text-muted">PulseCoach — Fitness-Coach Web-App</p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-warning/35 bg-warning/10 p-4 text-sm text-text-primary">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <div className="space-y-1">
            <p className="font-bold">Wichtiger Gesundheits- & Trainingshinweis</p>
            <p className="text-xs leading-relaxed text-text-secondary">
              PulseCoach ist ein digitales Trainingstagebuch und ersetzt keine ärztliche,
              physiotherapeutische oder sportmedizinische Beratung. Alle Übungen,
              Trainingspläne und Schätzwerte (z. B. 1RM-Berechnungen) werden auf eigene
              Verantwortung genutzt. Bei Schmerzen, Schwindel oder Vorerkrankungen brich das
              Training sofort ab und konsultiere eine Ärztin oder einen Arzt.
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            1. Geltungsbereich & kostenlose Nutzung
          </h2>
          <p>
            Diese Nutzungsbedingungen regeln die Nutzung der Web-App <strong>PulseCoach</strong>.
            Die Nutzung der App ist kostenlos; es werden keine kostenpflichtigen Abonnements oder
            In-App-Käufe über die Plattform abgewickelt.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            2. Benutzerkonto & Verhaltensregeln
          </h2>
          <p>
            Du bist für die Sicherheit deiner Zugangsdaten selbst verantwortlich. Wenn du
            Workouts, Kommentare oder Fotos im Freunde-Feed teilst, darfst du keine
            rechtswidrigen, beleidigenden oder fremde Urheber- bzw. Persönlichkeitsrechte
            verletzenden Inhalte hochladen. Bei Verstößen können Inhalte entfernt oder Konten
            eingeschränkt werden.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            3. Verfügbarkeit & Datensicherung
          </h2>
          <p>
            Wir bemühen uns um einen zuverlässigen Betrieb, können jedoch keine unterbrechungsfreie
            Verfügbarkeit garantieren. Über{" "}
            <strong>Einstellungen → Daten & Import</strong> kannst du jederzeit ein vollständiges
            CSV-Backup deiner Workouts herunterladen.
          </p>
        </section>

        <section className="space-y-2 text-sm text-text-secondary">
          <h2 className="text-base font-bold text-text-primary">
            4. Haftung & Urheberrecht
          </h2>
          <p>
            Für Schäden, die durch unsachgemäße Übungsausführung oder Selbstüberschätzung
            entstehen, wird keine Haftung übernommen. Die gesetzliche Haftung bei Vorsatz, grober
            Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder Gesundheit bleibt unberührt.
            Alle App-Grafiken, Texte und Layouts sind urheberrechtlich geschützt; Marken wie
            Strava, Google oder GitHub gehören den jeweiligen Rechteinhabern.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted">
          <span>Stand: Dezember 2026</span>
          <Link href="/privacy" className="font-semibold text-text-primary hover:underline">
            Zur Datenschutzerklärung →
          </Link>
        </div>
      </article>
    </div>
  );
}
