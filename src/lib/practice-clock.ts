import type { AgeBand } from "@/lib/accounts";

/**
 * Reloj de práctica (D-036): una cuenta atrás compartida por la conversación y los retos.
 * Vive solo en el navegador: la cuenta, en esta pestaña; los minutos elegidos, en este dispositivo.
 */

export const CLOCK_STEP = 5;
export const MIN_MINUTES = 5;
export const MAX_MINUTES = 60;

/** Minutos por edad, orientativos. El administrador puede no tener tramo: cuenta como adulto. */
const DEFAULT_MINUTES: Record<AgeBand, number> = { "6_9": 10, "10_13": 15, "14_17": 20, "18_mas": 20 };

export function defaultPracticeMinutes(ageBand: AgeBand | null) {
  return DEFAULT_MINUTES[ageBand ?? "18_mas"];
}

export type ClockState = {
  /** De quién es: en un dispositivo compartido, cada persona empieza con su reloj. */
  owner: string;
  day: string;
  defaultMinutes: number;
  minutes: number;
  elapsedMs: number;
  status: "idle" | "running" | "paused" | "done";
};

const SESSION_KEY = "acidev-english-reloj";
const minutesKey = (owner: string) => `acidev-english-reloj-minutos:${owner}`;

const STATUSES = ["idle", "running", "paused", "done"];

let state: ClockState | null = null;
const listeners = new Set<() => void>();

export function subscribeToClock(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function clockSnapshot() {
  return state;
}

function today() {
  return new Date().toDateString();
}

function validMinutes(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= MIN_MINUTES && value <= MAX_MINUTES;
}

// Sin almacenamiento (modo privado estricto), el reloj funciona hasta recargar la página.
function read(storage: () => Storage, key: string): unknown {
  try {
    return JSON.parse(storage().getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: unknown) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    // Ver el comentario de read().
  }
}

function update(next: ClockState) {
  state = next;
  write(() => sessionStorage, SESSION_KEY, next);
  listeners.forEach((listener) => listener());
}

function fresh(owner: string, defaultMinutes: number): ClockState {
  const chosen = read(() => localStorage, minutesKey(owner));
  return {
    owner,
    day: today(),
    defaultMinutes,
    minutes: validMinutes(chosen) ? chosen : defaultMinutes,
    elapsedMs: 0,
    status: "idle",
  };
}

/** Recupera la cuenta de esta pestaña si es de la misma persona y de hoy. */
export function loadClock(owner: string, defaultMinutes: number) {
  const saved = state ?? (read(() => sessionStorage, SESSION_KEY) as ClockState | null);
  const usable =
    saved &&
    saved.owner === owner &&
    saved.day === today() &&
    validMinutes(saved.minutes) &&
    Number.isFinite(saved.elapsedMs) &&
    saved.elapsedMs >= 0 &&
    STATUSES.includes(saved.status);
  update(usable ? { ...saved, defaultMinutes } : fresh(owner, defaultMinutes));
}

/** Al practicar (mensaje o reto) arranca solo si no había empezado: respeta la pausa. */
export function startClockOnPractice() {
  if (state?.status === "idle") update({ ...state, status: "running" });
}

export function toggleClock() {
  if (!state || state.status === "done") return;
  update({ ...state, status: state.status === "running" ? "paused" : "running" });
}

export function tickClock(ms: number) {
  if (state?.status !== "running") return;
  const goalMs = state.minutes * 60_000;
  const elapsedMs = Math.min(state.elapsedMs + ms, goalMs);
  update({ ...state, elapsedMs, status: elapsedMs >= goalMs ? "done" : "running" });
}

/** No se puede bajar hasta un tiempo que ya se ha practicado. */
export function canAdjust(clock: ClockState, change: number) {
  const minutes = clock.minutes + change;
  return validMinutes(minutes) && minutes * 60_000 > clock.elapsedMs;
}

export function adjustClock(change: number) {
  if (!state || !canAdjust(state, change)) return;
  const minutes = state.minutes + change;
  write(() => localStorage, minutesKey(state.owner), minutes);
  update({ ...state, minutes });
}

/** «5 minutos más»: solo para hoy, no cambia el tiempo elegido. */
export function extendClock() {
  if (!state || !canAdjust(state, CLOCK_STEP)) return;
  update({ ...state, minutes: state.minutes + CLOCK_STEP, status: "running" });
}

export function resetClock() {
  if (state) update(fresh(state.owner, state.defaultMinutes));
}
