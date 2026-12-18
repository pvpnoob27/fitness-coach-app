"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  StickyNote,
  Timer,
  Upload,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { StravaConnectCard } from "@/components/settings/StravaConnectCard";
import { detectLbsWeights, parseWorkoutCSV } from "@/lib/csvImport";
import { downloadWorkoutsCSV } from "@/lib/csvExport";
import { formatDuration, formatShortDate } from "@/lib/format";

export function CsvImportPanel() {
  const { exercises, workouts, user, importWorkoutSessions, pushToast } = useApp();
  const unit = user?.weightUnit ?? "kg";

  const [rawCsv, setRawCsv] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [convertLbsToKg, setConvertLbsToKg] = useState(true);
  const [autoCreateExercises, setAutoCreateExercises] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    importedWorkouts: number;
    importedExercises: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadCsvContent = (text: string, sourceName: string | null) => {
    setRawCsv(text);
    setFileName(sourceName);
    setImportResult(null);
    const looksLikeLbs = detectLbsWeights(text);
    setConvertLbsToKg(looksLikeLbs && unit === "kg");
  };

  const handleFile = async (file: File) => {
    try {
      const text = await file.text();
      loadCsvContent(text, file.name);
    } catch {
      pushToast({
        title: "Datei konnte nicht gelesen werden",
        description: "Bitte wähle eine gültige .csv-Datei aus.",
        type: "warning",
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const preview = useMemo(() => {
    if (!rawCsv.trim()) return null;
    return parseWorkoutCSV(rawCsv, exercises, workouts, { convertLbsToKg });
  }, [rawCsv, exercises, workouts, convertLbsToKg]);

  const handleImport = async () => {
    if (!preview || preview.sessions.length === 0) return;
    setImporting(true);
    try {
      const res = await importWorkoutSessions(
        preview.sessions,
        autoCreateExercises ? preview.newCustomExercises : []
      );
      setImportResult(res);
      setRawCsv("");
      setFileName(null);
      setShowPasteBox(false);
    } finally {
      setImporting(false);
    }
  };

  const resetSelection = () => {
    setRawCsv("");
    setFileName(null);
    setImportResult(null);
  };

  const totalLoggedSets = useMemo(
    () => workouts.reduce((acc, w) => acc + (w.totalSets || 0), 0),
    [workouts]
  );

  const handleExport = () => {
    if (workouts.length === 0) {
      pushToast({
        title: "Keine Workouts zum Exportieren",
        description: "Logge oder importiere zuerst mindestens ein Workout.",
        type: "info",
      });
      return;
    }
    downloadWorkoutsCSV(workouts);
    pushToast({
      title: "CSV-Backup heruntergeladen",
      description: `${workouts.length} Workouts (${totalLoggedSets} Sätze) exportiert.`,
      type: "success",
    });
  };

  return (
    <div className="space-y-5">
    <StravaConnectCard />
    <div className="space-y-5 rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-text-primary">Workouts aus CSV importieren</h2>
        <p className="mt-1 text-xs text-text-secondary">
          Importiere deine komplette Trainingshistorie aus anderen Fitness-Apps (z. B. Liftoff,
          Strong, Hevy). Datum, Dauer, Übungen, Sätze, Gewichte, Wdh., RPE, Distanz, Zeit und
          Notizen werden vollständig übernommen.
        </p>
      </div>

      {/* Success Banner after import */}
      {importResult && (
        <div className="rounded-2xl border border-accent/40 bg-accent-soft p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-bold text-text-primary">
                  Import erfolgreich abgeschlossen!
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {importResult.importedWorkouts} Workouts
                  {importResult.importedExercises > 0
                    ? ` und ${importResult.importedExercises} neue Übungen`
                    : ""}{" "}
                  wurden in dein Konto übernommen.
                </p>
              </div>
            </div>
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong"
            >
              Zum Verlauf <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? "border-accent bg-accent-soft"
            : "border-border bg-surface-elevated/40 hover:border-accent/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <FileSpreadsheet className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-bold text-text-primary">
          {fileName ? `Geladen: ${fileName}` : "CSV-Datei hier ablegen oder auswählen"}
        </p>
        <p className="mt-1 text-xs text-text-muted">
          Unterstützte Spalten: Datum, Dauer, Trainingsname, Übungsname, Satzanordnung, Gewicht,
          Wdh., Distanz, Sekunden, RPE, Notizen
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong"
          >
            <Upload className="h-3.5 w-3.5" /> CSV-Datei wählen
          </button>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-text-secondary transition hover:border-accent hover:text-text-primary"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            {showPasteBox ? "Textfeld schließen" : "CSV-Text einfügen"}
          </button>
          {rawCsv && (
            <button
              type="button"
              onClick={resetSelection}
              className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-text-muted hover:text-danger"
            >
              <X className="h-3.5 w-3.5" /> Zurücksetzen
            </button>
          )}
        </div>
      </div>

      {/* Optional Paste Textarea */}
      {showPasteBox && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
            CSV-Inhalt direkt einfügen
          </label>
          <textarea
            rows={5}
            value={rawCsv}
            onChange={(e) => loadCsvContent(e.target.value, "Zwischenablage")}
            placeholder="Datum,Dauer,Trainingsname,Übungsname,Satzanordnung,Gewicht,Wdh.,Distanz,Sekunden,RPE,Notizen&#10;2025-10-03 18:10:00,45 minutes,Push Day,Bankdrücken,0,110.23,10,0,0,,"
            className="w-full rounded-xl border border-border bg-surface-elevated p-3 font-mono text-xs text-text-primary outline-none focus:border-accent"
          />
        </div>
      )}

      {/* Live Preview */}
      {preview && (
        <div className="space-y-4 rounded-2xl border border-border bg-surface-elevated/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-text-primary">Import-Vorschau</h3>
            {preview.dateRange && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
                <Calendar className="h-3 w-3 text-accent" />
                {formatShortDate(preview.dateRange.from)} – {formatShortDate(preview.dateRange.to)}
              </span>
            )}
          </div>

          {preview.sessions.length === 0 ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                {preview.duplicateCount > 0
                  ? `Alle ${preview.duplicateCount} Workouts in dieser Datei wurden bereits importiert (Duplikatschutz aktiv).`
                  : "Keine gültigen Workout-Zeilen erkannt. Prüfe, ob die Kopfzeile (Datum, Übungsname, …) enthalten ist."}
              </div>
            </div>
          ) : (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] text-text-muted">Workouts</p>
                  <p className="mt-0.5 text-lg font-bold text-accent">{preview.sessions.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] text-text-muted">Sätze gesamt</p>
                  <p className="mt-0.5 text-lg font-bold text-text-primary">
                    {preview.totalSets.toLocaleString("de-DE")}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] text-text-muted">Neue Übungen</p>
                  <p className="mt-0.5 text-lg font-bold text-text-primary">
                    {preview.newCustomExercises.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] text-text-muted">Duplikate überspr.</p>
                  <p className="mt-0.5 text-lg font-bold text-text-secondary">
                    {preview.duplicateCount}
                  </p>
                </div>
              </div>

              {/* Extra Detected Data Badges */}
              {(preview.cardioSetsCount > 0 || preview.exerciseNotesCount > 0) && (
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {preview.cardioSetsCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2.5 py-1 font-semibold text-accent">
                      <Timer className="h-3 w-3" /> {preview.cardioSetsCount} Cardio-/Zeit-Sätze
                      erkannt
                    </span>
                  )}
                  {preview.exerciseNotesCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1 font-semibold text-text-secondary">
                      <StickyNote className="h-3 w-3 text-accent" /> {preview.exerciseNotesCount}{" "}
                      Übungs-Notizen werden übernommen
                    </span>
                  )}
                </div>
              )}

              {/* Unit Conversion Option */}
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border bg-surface p-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-text-primary">
                      Gewichte automatisch von lbs in kg umrechnen
                    </span>
                    {preview.detectedLbsExport && (
                      <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
                        lbs erkannt
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-text-muted">
                    Viele Apps exportieren intern in Pfund (z. B. 110.23 lbs → 50 kg). Aktiviere
                    dies, damit deine kg-Werte exakt stimmen.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={convertLbsToKg}
                  onChange={(e) => setConvertLbsToKg(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                />
              </label>

              {/* Auto-create Custom Exercises Option */}
              {preview.newCustomExercises.length > 0 && (
                <div className="rounded-xl border border-border bg-surface p-3">
                  <label className="flex cursor-pointer items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-text-primary">
                        {preview.newCustomExercises.length} unbekannte Übungen automatisch zur
                        Bibliothek hinzufügen
                      </span>
                      <p className="mt-0.5 text-[11px] text-text-muted">
                        Muskelgruppe und Equipment werden automatisch zugeordnet.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoCreateExercises}
                      onChange={(e) => setAutoCreateExercises(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                    />
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {preview.unmatchedExerciseNames.slice(0, 12).map((name) => (
                      <span
                        key={name}
                        className="rounded-lg bg-surface-elevated px-2 py-0.5 text-[11px] text-text-secondary"
                      >
                        {name}
                      </span>
                    ))}
                    {preview.unmatchedExerciseNames.length > 12 && (
                      <span className="rounded-lg bg-surface-elevated px-2 py-0.5 text-[11px] text-text-muted">
                        +{preview.unmatchedExerciseNames.length - 12} weitere
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Sample Workouts Preview */}
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
                  <Info className="h-3.5 w-3.5" /> Beispiel-Vorschau (neueste 3 Workouts)
                </p>
                <div className="space-y-2">
                  {preview.sessions.slice(0, 3).map((s, idx) => (
                    <div
                      key={`${s.startedAt}-${idx}`}
                      className="rounded-xl border border-border/80 bg-surface px-3 py-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-text-primary">{s.title}</span>
                        <span className="text-[11px] text-text-muted">
                          {formatShortDate(s.completedAt)} · {formatDuration(s.durationSeconds)} ·{" "}
                          {s.totalSets} Sätze
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-text-secondary">
                        {s.exercises
                          .map((ex) => {
                            const top = ex.sets[0];
                            if (!top) return ex.exerciseName;
                            if (top.weight > 0) {
                              return `${ex.exerciseName} (${top.weight}${unit}×${top.reps})`;
                            }
                            if (top.distance && top.distance > 0) {
                              return `${ex.exerciseName} (${top.distance} km)`;
                            }
                            if (top.durationSeconds && top.durationSeconds > 0) {
                              return `${ex.exerciseName} (${formatDuration(top.durationSeconds)})`;
                            }
                            return `${ex.exerciseName} (${top.reps} Wdh.)`;
                          })
                          .join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => void handleImport()}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-50"
                >
                  {importing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Importiert...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" /> {preview.sessions.length} Workouts importieren
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>

    {/* CSV Backup Export Card */}
    <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-text-primary">Daten exportieren (CSV-Backup)</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Lade deine komplette Trainingshistorie ({workouts.length} Workouts ·{" "}
            {totalLoggedSets.toLocaleString("de-DE")} Sätze) jederzeit als CSV-Datei im selben Format
            herunter — kompatibel mit Excel, Numbers & PulseCoach-Re-Import.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={workouts.length === 0}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-accent/40 bg-accent-soft px-4 py-2.5 text-xs font-bold text-accent transition hover:bg-accent hover:text-accent-foreground disabled:opacity-40 sm:text-sm"
        >
          <Download className="h-4 w-4" /> CSV herunterladen
        </button>
      </div>
    </div>
    </div>
  );
}
