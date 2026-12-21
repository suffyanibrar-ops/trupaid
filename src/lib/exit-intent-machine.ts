/**
 * Two-stage exit-intent state machine.
 *
 * Pure and deterministic so the sequence can be unit tested without a browser
 * (see scripts/exit-intent-test.ts).
 *
 *   NOT_ELIGIBLE ──ENGAGE──▶ READY_FOR_FIRST ──EXIT_INTENT──▶ FIRST_OPEN
 *                                                              │
 *                                        DISMISS ──────────────┼──▶ CONVERT ▶ CONVERTED
 *                                                              ▼
 *                                                      FIRST_DISMISSED
 *                                                              │ COOLDOWN_ELAPSED
 *                                                              ▼
 *                                                     READY_FOR_SECOND ──EXIT_INTENT──▶ SECOND_OPEN
 *                                                                                          │
 *                                                                     DISMISS ─────────────┴──▶ COMPLETED
 *
 * Rules enforced by the reducer:
 *  - at most two offers per session; a third is impossible (COMPLETED/CONVERTED are absorbing)
 *  - the second offer is only reachable after the first was dismissed AND a cooldown elapsed
 *  - CONVERT is accepted from any state and suppresses everything afterwards
 */
export type ExitState =
  | "NOT_ELIGIBLE"
  | "READY_FOR_FIRST"
  | "FIRST_OPEN"
  | "FIRST_DISMISSED"
  | "READY_FOR_SECOND"
  | "SECOND_OPEN"
  | "COMPLETED"
  | "CONVERTED";

export type ExitEvent = "ENGAGE" | "EXIT_INTENT" | "DISMISS" | "COOLDOWN_ELAPSED" | "CONVERT";

export const ABSORBING_STATES: ExitState[] = ["COMPLETED", "CONVERTED"];

/** States in which no modal should be on screen. */
export const isClosed = (state: ExitState) =>
  state === "NOT_ELIGIBLE" ||
  state === "READY_FOR_FIRST" ||
  state === "FIRST_DISMISSED" ||
  state === "READY_FOR_SECOND" ||
  state === "COMPLETED" ||
  state === "CONVERTED";

/** Which offer (if any) is currently displayed. */
export function openOffer(state: ExitState): 1 | 2 | null {
  if (state === "FIRST_OPEN") return 1;
  if (state === "SECOND_OPEN") return 2;
  return null;
}

export function reduce(state: ExitState, event: ExitEvent): ExitState {
  if (event === "CONVERT") return "CONVERTED";
  if (ABSORBING_STATES.includes(state)) return state;

  switch (state) {
    case "NOT_ELIGIBLE":
      return event === "ENGAGE" ? "READY_FOR_FIRST" : state;
    case "READY_FOR_FIRST":
      return event === "EXIT_INTENT" ? "FIRST_OPEN" : state;
    case "FIRST_OPEN":
      return event === "DISMISS" ? "FIRST_DISMISSED" : state;
    case "FIRST_DISMISSED":
      return event === "COOLDOWN_ELAPSED" ? "READY_FOR_SECOND" : state;
    case "READY_FOR_SECOND":
      return event === "EXIT_INTENT" ? "SECOND_OPEN" : state;
    case "SECOND_OPEN":
      return event === "DISMISS" ? "COMPLETED" : state;
    default:
      return state;
  }
}

export const EXIT_STORAGE_KEY = "tp-exit-state";
export const EXIT_COOLDOWN_KEY = "tp-exit-cooldown-until";
export const EXIT_CONVERTED_KEY = "tp-exit-converted";

/** Minimum engagement before the first offer is eligible. */
export const EXIT_ELIGIBILITY = {
  minTimeMs: 15_000,
  /** 25–30s between dismissing one offer and being eligible for the next. */
  cooldownMs: 25_000,
  /** 7 days before a completed sequence is eligible again (same browser). */
  completionCooldownMs: 7 * 24 * 60 * 60 * 1000,
} as const;

/** Routes where conversion overlays must never appear. */
export const EXIT_EXCLUDED_ROUTES = [
  "/admin",
  "/thank-you",
  "/request-billing-review",
  "/request-consultation",
  "/contact",
  "/patient-helpdesk",
];

export function isExcludedRoute(pathname: string): boolean {
  return EXIT_EXCLUDED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/** Safe storage accessors — any storage failure degrades to "no state". */
export function loadExitState(storage: Pick<Storage, "getItem"> | null): ExitState {
  try {
    const raw = storage?.getItem(EXIT_STORAGE_KEY);
    const allowed: ExitState[] = [
      "NOT_ELIGIBLE",
      "READY_FOR_FIRST",
      "FIRST_OPEN",
      "FIRST_DISMISSED",
      "READY_FOR_SECOND",
      "SECOND_OPEN",
      "COMPLETED",
      "CONVERTED",
    ];
    return allowed.includes(raw as ExitState) ? (raw as ExitState) : "NOT_ELIGIBLE";
  } catch {
    return "NOT_ELIGIBLE";
  }
}

export function saveExitState(storage: Pick<Storage, "setItem"> | null, state: ExitState) {
  try {
    storage?.setItem(EXIT_STORAGE_KEY, state);
  } catch {
    /* storage unavailable — the in-memory state still drives this visit */
  }
}
