import type {
  EquipmentType,
  Exercise,
  MuscleGroup,
  SetType,
  WorkoutExerciseLog,
  WorkoutSession,
  WorkoutSet,
} from "@/types";
import { generateId } from "@/lib/format";

const LBS_PER_KG = 2.20462262185;

// Map common German fitness-app exercise names directly to PulseCoach exercise IDs
const EXERCISE_NAME_ALIASES: Record<string, string> = {
  liegestütze: "pushups-classic",
  "decline-liegestütz": "pushups-classic",
  dips: "dips-chest",
  "sitzende dip-maschine": "seated-dip-machine",
  "maschinen-brustfly": "butterfly-machine",
  brustdrücken: "chest-press-machine",
  "iso-laterales bankdrücken": "iso-lateral-bench-press",
  bankdrücken: "bench-press-barbell",
  "bankdrücken mit kurzhanteln": "flat-db-press",
  "schrägbankdrücken mit kurzhanteln": "incline-db-press",
  "schrägbankdrücken an der maschine": "incline-chest-press-machine",
  latziehen: "lat-pulldown-wide",
  "latzug mit engem griff": "lat-pulldown-close-v",
  "sitzendes kabelrudern": "seated-cable-row-close",
  "breitgriff sitzendes kabelrudern": "seated-cable-row-wide",
  maschinenrudern: "chest-supported-row",
  "iso-laterales hochrudern": "iso-lateral-high-row",
  kurzhantelbankzug: "db-bench-row",
  "t-bar ruderzug": "t-bar-row",
  "klimmzüge": "pullups-wide",
  "klimmzüge mit weitem griff": "pullups-wide",
  "enger-griff-klimmzüge": "chinups-underhand",
  "kurzhantel-schulterheben": "db-shrugs",
  rückenstreckung: "back-extension",
  "horizontale beinpresse": "leg-press-horizontal",
  "wadenheben mit maschine": "standing-calf-raise",
  "sitzende wadenheben": "seated-calf-raise",
  "maschinen-wadenpresse": "calf-press-machine",
  "liegende beinbeuger": "leg-curl-lying",
  "sitzender beinbeuger": "leg-curl-seated",
  hüftadduktion: "hip-adductor-machine",
  hüftabduktion: "hip-abductor-machine",
  beinstrecken: "leg-extension-machine",
  eigengewichtskniebeuge: "goblet-squat",
  ausfallschritt: "walking-lunges-db",
  "kabel-seitheben": "lateral-raise-cable",
  "kurzhantel seitheben": "lateral-raise-db",
  "maschinen-seitheben": "lateral-raise-machine",
  "reverse flys an der maschine": "reverse-butterfly-machine",
  "schulterdrücken mit maschine": "shoulder-press-machine",
  "sitzende kurzhantel-schulterpresse": "seated-db-shoulder-press",
  "sitzendes schulterdrücken": "seated-db-shoulder-press",
  trizepsdrücken: "tricep-pushdown-bar",
  "trizeps-seil-drücken": "tricep-pushdown-rope",
  "kabel-trizepsstrecken über kopf": "overhead-tricep-rope",
  "maschinen-trizepsstrecken": "tricep-extension-machine",
  "liegende trizeps-extension": "skullcrushers-ez",
  "maschinen-bizeps-curl": "preacher-curl-machine",
  "scott-curl": "preacher-curl-machine",
  "kabel-bizepscurl": "cable-curl-bar",
  "einarmiges kabel-bizepscurl": "cable-curl-bar",
  "schrägbank-kurzhantelcurl": "incline-db-curl",
  "schrägbank hammer curls": "incline-hammer-curl",
  "maschine sitzender crunch": "ab-crunch-machine",
  rumpfrotationsmaschine: "torso-rotation-machine",
  "sit-ups": "decline-situp",
  "negativ-sit-up": "decline-situp",
  "farmer-gang": "farmers-walk",
  laufen: "cardio-running",
  schwimmen: "cardio-swimming",
  rudergerät: "cardio-rowing",
  treppe: "cardio-stairmaster",
  boxen: "cardio-boxing",
  fußball: "cardio-football",
  skifahren: "cardio-skiing",
  "schlitten schieben": "cardio-sled-push",
  radfahren: "cardio-cycling",
  // Hevy German exercise names
  "beinpresse sitzend": "leg-press-horizontal",
  "hüftadduktion (maschine)": "hip-adductor-machine",
  "hüftabduktion (maschine)": "hip-abductor-machine",
  "trizeps-pushdown (kabelzug)": "tricep-pushdown-bar",
  "trizeps-pushdown mit seil (kabelzug)": "tricep-pushdown-rope",
  "einarmiges seitheben (kabelzug)": "lateral-raise-cable",
  butterfly: "butterfly-machine",
  "brustpresse (maschine)": "chest-press-machine",
  "preacher curl (maschine)": "preacher-curl-machine",
  "latzug - enger griff (kabelzug)": "lat-pulldown-close-v",
  "latzug (kabelzug)": "lat-pulldown-wide",
  "rudern sitzend (maschine)": "chest-supported-row",
  "sitzendes rudern - stangengriff (kabelzug)": "seated-cable-row-wide",
  "reverse fliegende (maschine)": "reverse-butterfly-machine",
  "dip-maschine sitzend": "seated-dip-machine",
  hyperextension: "back-extension",
  "bankdrücken (kurzhantel)": "flat-db-press",
  "schulterpresse (kurzhantel)": "seated-db-shoulder-press",
  "schulterheben (kurzhantel)": "db-shrugs",
  "bizepscurl (kabelzug)": "cable-curl-bar",
  "crunch am kabelzug": "cable-crunch",
  "face pull": "face-pulls-cable",
  laufband: "cardio-running",
  gehen: "cardio-running",
  "rumänisches kreuzheben (multipresse)": "romanian-deadlift-barbell",
};

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function guessMuscleGroup(name: string): MuscleGroup {
  const n = name.toLowerCase();
  if (/laufen|schwimmen|boxen|fußball|skifahren|treppe|rudergerät|radfahr|ergometer|schlitten|joggen|cardio/.test(n)) {
    return "cardio";
  }
  if (/brust|bankdrück|fly|liegestütz|pec/.test(n)) return "brust";
  if (/lat|ruder|klimmzug|rücken|shrug|schulterheben|bankzug/.test(n)) return "ruecken";
  if (/bein|waden|hüft|kniebeug|squat|ausfallschritt|addukt|abdukt/.test(n)) return "beine";
  if (/schulter|seitheben|reverse fly|overhead|ohp/.test(n)) return "schultern";
  if (/bizeps|trizeps|curl|dip/.test(n)) return "arme";
  if (/bauch|crunch|sit-up|rumpf|plank|core/.test(n)) return "core";
  return "ganzkoerper";
}

function guessEquipment(name: string): EquipmentType {
  const n = name.toLowerCase();
  if (/maschine|beinpresse|addukt|abdukt|beinstrecken|beinbeuger|wadenheben|rotationsmaschine/.test(n)) {
    return "maschine";
  }
  if (/kabel|latzug|latziehen|seil/.test(n)) return "kabelzug";
  if (/kurzhantel/.test(n)) return "kurzhantel";
  if (/langhantel|t-bar|bankdrücken/.test(n)) return "langhantel";
  return "bodyweight";
}

/**
 * RFC-4180 compliant CSV parser supporting quoted multiline fields, escaped quotes,
 * UTF-8 BOM, and both comma and semicolon delimiters.
 */
export function parseCSVRows(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  if (!text.trim()) return [];

  // Detect delimiter from first line
  const firstLineEnd = text.indexOf("\n");
  const headerLine = firstLineEnd === -1 ? text : text.slice(0, firstLineEnd);
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  const semiCount = (headerLine.match(/;/g) ?? []).length;
  const delimiter = semiCount > commaCount ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function parseDurationString(raw: string): number {
  const clean = (raw || "").trim();
  if (!clean) return 0;

  // Format: "00 hours 44 minutes 53 seconds" or German equivalents
  const hmsWords = clean.match(
    /(\d+)\s*(?:hours?|std\.?|h)\s*(\d+)\s*(?:minutes?|min\.?|m)\s*(\d+)\s*(?:seconds?|sek\.?|s)/i
  );
  if (hmsWords) {
    return (
      Number(hmsWords[1]) * 3600 +
      Number(hmsWords[2]) * 60 +
      Number(hmsWords[3])
    );
  }

  // Format: "HH:MM:SS" or "MM:SS"
  const colonParts = clean.split(":").map((p) => Number(p.trim()));
  if (colonParts.length === 3 && colonParts.every((n) => !Number.isNaN(n))) {
    return colonParts[0] * 3600 + colonParts[1] * 60 + colonParts[2];
  }
  if (colonParts.length === 2 && colonParts.every((n) => !Number.isNaN(n))) {
    return colonParts[0] * 60 + colonParts[1];
  }

  const minsMatch = clean.match(/(\d+)\s*min/i);
  if (minsMatch) return Number(minsMatch[1]) * 60;

  return 0;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0, januar: 0, january: 0,
  feb: 1, februar: 1, february: 1,
  mär: 2, maerz: 2, märz: 2, mar: 2, march: 2,
  apr: 3, april: 3,
  mai: 4, may: 4,
  jun: 5, juni: 5, june: 5,
  jul: 6, juli: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  okt: 9, oktober: 9, oct: 9, october: 9,
  nov: 10, november: 10,
  dez: 11, dezember: 11, dec: 11, december: 11,
};

function parseTimestamp(raw: string): Date | null {
  const clean = (raw || "").trim();
  if (!clean) return null;

  // Format: "18 Dez. 2026, 16:43" or "30 Sept. 2026, 07:21" (Hevy DE/EN)
  const hevyMatch = clean.match(
    /^(\d{1,2})\.?\s+([A-Za-zÄÖÜäöü]+)\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/
  );
  if (hevyMatch) {
    const day = Number(hevyMatch[1]);
    const monthKey = hevyMatch[2].toLowerCase().replace(/\.$/, "");
    const month = MONTH_MAP[monthKey];
    const year = Number(hevyMatch[3]);
    const hour = Number(hevyMatch[4]);
    const minute = Number(hevyMatch[5]);
    const second = hevyMatch[6] ? Number(hevyMatch[6]) : 0;
    if (month !== undefined) {
      const parsed = new Date(year, month, day, hour, minute, second);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
  }

  // Format: "2024-09-07 09:37:26" -> ISO-like local date
  const isoCandidate = clean.includes("T") ? clean : clean.replace(" ", "T");
  const d = new Date(isoCandidate);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseSetType(rawSetType: string, rawSupersetId: string): SetType | undefined {
  const t = (rawSetType || "").trim().toLowerCase();
  if (t === "warmup" || t === "warm-up" || t === "w") return "warmup";
  if (t === "dropset" || t === "drop" || t === "d") return "dropset";
  if (t === "failure" || t === "f") return "failure";
  if (t === "superset" || t === "s" || (rawSupersetId && rawSupersetId.trim() !== "")) {
    return "superset";
  }
  return "normal";
}

function roundWeight(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  // Round to nearest 0.25 kg if very close to .0 or .5, otherwise 0.1
  const nearestHalf = Math.round(val * 2) / 2;
  if (Math.abs(val - nearestHalf) < 0.08) {
    return nearestHalf;
  }
  return Math.round(val * 10) / 10;
}

function inferWorkoutTitle(exercises: WorkoutExerciseLog[]): string {
  const counts = new Map<MuscleGroup, number>();
  for (const ex of exercises) {
    counts.set(ex.muscleGroup, (counts.get(ex.muscleGroup) ?? 0) + ex.sets.length);
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const top = sorted.map(([m]) => m);

  if (top.length === 0) return "Importiertes Workout";
  if (top[0] === "beine") return "Leg Day — Beine";
  if (top[0] === "brust" || (top.includes("brust") && top.includes("schultern"))) {
    return "Push Day — Brust & Schultern";
  }
  if (top[0] === "ruecken") return "Pull Day — Rücken & Bizeps";
  if (top[0] === "arme") return "Arm- & Oberkörper-Workout";
  if (top[0] === "core") return "Core & Rumpf";
  if (top[0] === "schultern") return "Schulter- & Arm-Workout";
  return exercises.length === 1 ? exercises[0].exerciseName : "Ganzkörper-Workout";
}

export interface ParsedImportPreview {
  sessions: Omit<WorkoutSession, "id" | "userId">[];
  newCustomExercises: Omit<Exercise, "id" | "isCustom" | "userId">[];
  totalRows: number;
  totalSets: number;
  duplicateCount: number;
  detectedLbsExport: boolean;
  dateRange: { from: string; to: string } | null;
  unmatchedExerciseNames: string[];
  cardioSetsCount: number;
  exerciseNotesCount: number;
}

export function detectLbsWeights(rawText: string): boolean {
  const rows = parseCSVRows(rawText);
  if (rows.length < 2) return false;
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  // If header explicitly declares kg (e.g. Hevy's "weight_kg"), never treat as lbs
  if (headers.some((h) => h === "weight_kg" || h.includes("(kg)"))) {
    return false;
  }
  const weightIdx = headers.findIndex(
    (h) => h.includes("gewicht") || h === "weight" || h === "weight_lbs"
  );
  if (weightIdx === -1) return false;

  let suspiciousCount = 0;
  let nonZeroCount = 0;

  for (let i = 1; i < Math.min(rows.length, 150); i++) {
    const val = Number((rows[i][weightIdx] ?? "").replace(",", "."));
    if (!Number.isFinite(val) || val <= 0) continue;
    nonZeroCount++;
    const kg = val / LBS_PER_KG;
    const nearestHalfKg = Math.round(kg * 2) / 2;
    const isExactKgWhenConverted = Math.abs(kg - nearestHalfKg) < 0.05;
    const isCleanNumberRaw = Math.abs(val - Math.round(val * 2) / 2) < 0.01;
    if (isExactKgWhenConverted && !isCleanNumberRaw) {
      suspiciousCount++;
    }
  }

  return nonZeroCount >= 3 && suspiciousCount / nonZeroCount >= 0.45;
}

export function parseWorkoutCSV(
  rawText: string,
  existingExercises: Exercise[],
  existingWorkouts: WorkoutSession[],
  options: { convertLbsToKg: boolean }
): ParsedImportPreview {
  const rows = parseCSVRows(rawText);
  if (rows.length < 2) {
    return {
      sessions: [],
      newCustomExercises: [],
      totalRows: 0,
      totalSets: 0,
      duplicateCount: 0,
      detectedLbsExport: false,
      dateRange: null,
      unmatchedExerciseNames: [],
      cardioSetsCount: 0,
      exerciseNotesCount: 0,
    };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const col = (candidates: string[]) => {
    // Prefer exact header match first, then substring match
    for (const c of candidates) {
      const exact = headers.findIndex((h) => h === c);
      if (exact !== -1) return exact;
    }
    return headers.findIndex((h) => candidates.some((c) => h.includes(c)));
  };

  const idxDate = col(["datum", "start_time", "start time", "date"]);
  const idxEndTime = col(["end_time", "end time"]);
  const idxDuration = col(["dauer", "workout duration", "duration"]);
  const idxTitle = col(["trainingsname", "workout name", "title"]);
  const idxDescription = col(["description", "beschreibung"]);
  const idxExercise = col(["übungsname", "exercise_title", "exercise name", "exercise"]);
  const idxSetOrder = col(["satzanordnung", "set_index", "set order", "set_order"]);
  const idxSetType = col(["set_type", "set type", "satztyp"]);
  const idxSupersetId = col(["superset_id", "superset"]);
  const idxWeight = col(["gewicht", "weight_kg", "weight_lbs", "weight"]);
  const idxReps = col(["wdh.", "wdh", "reps"]);
  const idxDistance = col(["distanz", "distance_km", "distance"]);
  const idxSeconds = col(["sekunden", "duration_seconds", "seconds"]);
  const idxRpe = col(["rpe"]);
  const idxNotes = col(["notizen", "exercise_notes", "notes"]);

  const detectedLbsExport = detectLbsWeights(rawText);

  // Build lookup map of existing exercises
  const byId = new Map<string, Exercise>();
  const byNormName = new Map<string, Exercise>();
  for (const ex of existingExercises) {
    byId.set(ex.id, ex);
    byNormName.set(normalizeKey(ex.name), ex);
  }

  // Track duplicates against existing workouts
  const existingSignatures = new Set(
    existingWorkouts.map((w) => {
      const ts = Math.floor(new Date(w.startedAt).getTime() / 60000);
      return `${ts}|${w.totalSets}`;
    })
  );

  interface RawSetRow {
    order: number;
    weight: number;
    reps: number;
    distance: number;
    seconds: number;
    rpe: number | null;
    setType?: SetType;
    notes: string;
  }

  interface GroupedSession {
    date: Date;
    durationSeconds: number;
    rawTitle: string;
    description: string;
    exercises: Map<string, { rawName: string; sets: RawSetRow[]; notes: Set<string> }>;
  }

  const grouped = new Map<string, GroupedSession>();
  const unmatchedMap = new Map<string, Omit<Exercise, "id" | "isCustom" | "userId">>();
  let cardioSetsCount = 0;
  let exerciseNotesCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const rawDate = r[idxDate] ?? "";
    const rawExercise = (r[idxExercise] ?? "").trim();
    if (!rawDate || !rawExercise) continue;

    const date = parseTimestamp(rawDate);
    if (!date) continue;

    const rawTitle = idxTitle >= 0 ? (r[idxTitle] ?? "").trim() : "";
    const rawDescription = idxDescription >= 0 ? (r[idxDescription] ?? "").trim() : "";
    const rawDuration =
      idxDuration >= 0 && idxDuration !== idxSeconds ? (r[idxDuration] ?? "") : "";
    const rawEndTime = idxEndTime >= 0 ? (r[idxEndTime] ?? "") : "";
    const sessionKey = `${rawDate.trim()}|${rawTitle}`;

    let group = grouped.get(sessionKey);
    if (!group) {
      let parsedDur = parseDurationString(rawDuration);
      if (parsedDur <= 0 && rawEndTime) {
        const endDate = parseTimestamp(rawEndTime);
        if (endDate && endDate > date) {
          parsedDur = Math.round((endDate.getTime() - date.getTime()) / 1000);
        }
      }
      // Cap obviously forgotten timers (> 6h) to 60 min estimate while keeping real durations
      const safeDuration = parsedDur > 6 * 3600 ? 3600 : parsedDur;
      group = {
        date,
        durationSeconds: safeDuration,
        rawTitle,
        description: rawDescription,
        exercises: new Map(),
      };
      grouped.set(sessionKey, group);
    }

    const rawWeight = idxWeight >= 0 ? Number((r[idxWeight] ?? "0").replace(",", ".")) : 0;
    const weight =
      rawWeight > 0
        ? options.convertLbsToKg
          ? roundWeight(rawWeight / LBS_PER_KG)
          : roundWeight(rawWeight)
        : 0;

    const reps = idxReps >= 0 ? Math.max(0, Math.round(Number((r[idxReps] ?? "0").replace(",", ".")) || 0)) : 0;
    const distance = idxDistance >= 0 ? Number((r[idxDistance] ?? "0").replace(",", ".")) || 0 : 0;
    const seconds = idxSeconds >= 0 ? Math.round(Number((r[idxSeconds] ?? "0").replace(",", ".")) || 0) : 0;
    const rpeVal = idxRpe >= 0 ? Number((r[idxRpe] ?? "").replace(",", ".")) : NaN;
    const rpe = Number.isFinite(rpeVal) && rpeVal >= 5 && rpeVal <= 10 ? rpeVal : null;
    const setOrder = idxSetOrder >= 0 ? Number(r[idxSetOrder] ?? 0) || 0 : 0;
    const setType = parseSetType(
      idxSetType >= 0 ? (r[idxSetType] ?? "") : "",
      idxSupersetId >= 0 ? (r[idxSupersetId] ?? "") : ""
    );
    const note = idxNotes >= 0 ? (r[idxNotes] ?? "").trim() : "";

    if (distance > 0 || seconds > 0) cardioSetsCount++;

    const exKey = normalizeKey(rawExercise);
    let exGroup = group.exercises.get(exKey);
    if (!exGroup) {
      exGroup = { rawName: rawExercise, sets: [], notes: new Set() };
      group.exercises.set(exKey, exGroup);
    }

    exGroup.sets.push({
      order: setOrder,
      weight,
      reps,
      distance,
      seconds,
      rpe,
      setType,
      notes: note,
    });
    if (note) exGroup.notes.add(note);
  }

  const sessions: Omit<WorkoutSession, "id" | "userId">[] = [];
  let duplicateCount = 0;
  let totalSets = 0;
  let minDate: Date | null = null;
  let maxDate: Date | null = null;

  for (const group of grouped.values()) {
    const exerciseLogs: WorkoutExerciseLog[] = [];
    let sessionVolume = 0;
    let sessionSets = 0;

    for (const exGroup of group.exercises.values()) {
      const norm = normalizeKey(exGroup.rawName);
      const aliasId = EXERCISE_NAME_ALIASES[norm];
      const matched = (aliasId ? byId.get(aliasId) : undefined) ?? byNormName.get(norm);

      let exerciseId: string;
      let exerciseName: string;
      let muscleGroup: MuscleGroup;

      if (matched) {
        exerciseId = matched.id;
        exerciseName = matched.name;
        muscleGroup = matched.muscleGroup;
      } else {
        exerciseId = `imported-${norm.replace(/[^a-z0-9]+/g, "-")}`;
        exerciseName = exGroup.rawName;
        muscleGroup = guessMuscleGroup(exGroup.rawName);

        if (!unmatchedMap.has(norm)) {
          unmatchedMap.set(norm, {
            name: exGroup.rawName,
            muscleGroup,
            secondaryMuscles: [],
            equipment: guessEquipment(exGroup.rawName),
            difficulty: "anfaenger",
            instructions: ["Aus deinem CSV-Import übernommen."],
            tips: "Importierte Übung — du kannst Details jederzeit anpassen.",
          });
        }
      }

      const sortedSets = [...exGroup.sets].sort((a, b) => a.order - b.order);
      const mappedSets: WorkoutSet[] = sortedSets.map((s) => {
        sessionSets++;
        sessionVolume += s.weight * s.reps;
        return {
          id: generateId("set"),
          weight: s.weight,
          reps: s.reps,
          rpe: s.rpe,
          setType: s.setType,
          distance: s.distance > 0 ? s.distance : null,
          durationSeconds: s.seconds > 0 ? s.seconds : null,
          completed: true,
        };
      });

      const mergedNotes = Array.from(exGroup.notes).filter(Boolean).join(" · ");
      if (mergedNotes) exerciseNotesCount++;

      exerciseLogs.push({
        id: generateId("wex"),
        exerciseId,
        exerciseName,
        muscleGroup,
        notes: mergedNotes || undefined,
        sets: mappedSets,
      });
    }

    if (exerciseLogs.length === 0) continue;

    const sig = `${Math.floor(group.date.getTime() / 60000)}|${sessionSets}`;
    if (existingSignatures.has(sig)) {
      duplicateCount++;
      continue;
    }

    const startedAt = group.date.toISOString();
    const completedDate = new Date(
      group.date.getTime() + Math.max(60, group.durationSeconds) * 1000
    );
    const completedAt = completedDate.toISOString();

    if (!minDate || group.date < minDate) minDate = group.date;
    if (!maxDate || group.date > maxDate) maxDate = group.date;

    totalSets += sessionSets;

    sessions.push({
      title: group.rawTitle || inferWorkoutTitle(exerciseLogs),
      planId: null,
      startedAt,
      completedAt,
      durationSeconds: group.durationSeconds > 0 ? group.durationSeconds : 1800,
      notes: group.description || undefined,
      exercises: exerciseLogs,
      totalVolume: Math.round(sessionVolume * 10) / 10,
      totalSets: sessionSets,
    });
  }

  sessions.sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return {
    sessions,
    newCustomExercises: Array.from(unmatchedMap.values()),
    totalRows: rows.length - 1,
    totalSets,
    duplicateCount,
    detectedLbsExport,
    dateRange:
      minDate && maxDate
        ? { from: minDate.toISOString(), to: maxDate.toISOString() }
        : null,
    unmatchedExerciseNames: Array.from(unmatchedMap.values()).map((e) => e.name),
    cardioSetsCount,
    exerciseNotesCount,
  };
}
