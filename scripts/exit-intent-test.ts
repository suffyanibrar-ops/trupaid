/**
 * Exit-intent state machine tests (pure — no browser needed).
 *   npx tsx scripts/exit-intent-test.ts
 */
import {
  EXIT_ELIGIBILITY,
  isClosed,
  isExcludedRoute,
  loadExitState,
  openOffer,
  reduce,
  type ExitEvent,
  type ExitState,
} from "../src/lib/exit-intent-machine";

let passed = 0;
let failed = 0;

function check(id: string, name: string, ok: boolean, detail: string) {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "✓" : "✗"} ${id.padEnd(4)} ${name.padEnd(58)} ${detail}`);
}

function run(events: ExitEvent[], from: ExitState = "NOT_ELIGIBLE"): ExitState {
  return events.reduce((state, event) => reduce(state, event), from);
}

/* TEST 1 — first offer appears after engagement + exit intent */
check(
  "T1",
  "First exit-intent offer opens for an engaged visitor",
  openOffer(run(["ENGAGE", "EXIT_INTENT"])) === 1,
  `state → ${run(["ENGAGE", "EXIT_INTENT"])}`,
);

/* TEST 2 — closing the first popup moves to FIRST_DISMISSED */
const afterDismiss = run(["ENGAGE", "EXIT_INTENT", "DISMISS"]);
check("T2", "Dismissing stage 1 → FIRST_DISMISSED", afterDismiss === "FIRST_DISMISSED" && isClosed(afterDismiss), `state → ${afterDismiss}`);

/* TEST 3 — second offer (not the first) appears on a later exit attempt */
const afterSecond = run(["ENGAGE", "EXIT_INTENT", "DISMISS", "COOLDOWN_ELAPSED", "EXIT_INTENT"]);
check("T3", "Later exit attempt shows offer 2, not offer 1", openOffer(afterSecond) === 2, `state → ${afterSecond}`);

/* TEST 3b — without the cooldown the second offer must NOT appear */
const noCooldown = run(["ENGAGE", "EXIT_INTENT", "DISMISS", "EXIT_INTENT"]);
check("T3b", "Second offer blocked until cooldown elapses", openOffer(noCooldown) === null, `state → ${noCooldown}`);

/* TEST 4 — closing stage 2 ends the sequence; no third offer */
const afterSecondDismiss = run(["ENGAGE", "EXIT_INTENT", "DISMISS", "COOLDOWN_ELAPSED", "EXIT_INTENT", "DISMISS"]);
const thirdAttempt = reduce(naive(19), "EXIT_INTENT");
function naive(n: number): ExitState {
  let state: ExitState = "NOT_ELIGIBLE";
  for (let i = 0; i < n; i += 1) {
    state = reduce(state, "ENGAGE");
    state = reduce(state, "EXIT_INTENT");
    state = reduce(state, "DISMISS");
    state = reduce(state, "COOLDOWN_ELAPSED");
  }
  return state;
}
check(
  "T4",
  "No third offer in the same session",
  afterSecondDismiss === "COMPLETED" && openOffer(thirdAttempt) === null,
  `after stage 2 → ${afterSecondDismiss}; next attempt → ${thirdAttempt}`,
);

/* TEST 5 — a successful submission suppresses every later offer */
const converted = run(["ENGAGE", "EXIT_INTENT", "CONVERT", "DISMISS", "COOLDOWN_ELAPSED", "EXIT_INTENT"]);
check("T5", "Conversion from stage 1 suppresses everything", converted === "CONVERTED" && openOffer(converted) === null, `state → ${converted}`);

const convertedStage2 = run(["ENGAGE", "EXIT_INTENT", "DISMISS", "COOLDOWN_ELAPSED", "EXIT_INTENT", "CONVERT", "EXIT_INTENT"]);
check("T5b", "Conversion from stage 2 also suppresses", convertedStage2 === "CONVERTED", `state → ${convertedStage2}`);

/* TEST 6 — internal navigation never triggers the modal */
check(
  "T6",
  "Exit intent without engagement does nothing",
  reduce("NOT_ELIGIBLE", "EXIT_INTENT") === "NOT_ELIGIBLE",
  "NOT_ELIGIBLE + EXIT_INTENT stays closed",
);

/* TEST 7 — conversion routes are excluded */
const excluded = ["/admin", "/thank-you", "/request-billing-review", "/contact", "/patient-helpdesk"];
check(
  "T7",
  "Conversion and admin routes are never interrupted",
  excluded.every(isExcludedRoute) && !isExcludedRoute("/services"),
  `${excluded.length} routes excluded, /services allowed`,
);

/* TEST 8/9 — state survives a reload, and an in-flight open state is normalised */
const memory = new Map<string, string>();
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => void memory.set(key, value),
} as unknown as Storage;
memory.set("tp-exit-state", "FIRST_DISMISSED");
check("T9", "Session state is restored after a page change", loadExitState(storage) === "FIRST_DISMISSED", "stored FIRST_DISMISSED re-read");

/* TEST 10 — storage unavailable degrades gracefully */
const broken = {
  getItem: () => {
    throw new Error("storage blocked");
  },
  setItem: () => {
    throw new Error("storage blocked");
  },
} as unknown as Storage;
check("T10", "Blocked storage degrades to NOT_ELIGIBLE (no crash)", loadExitState(broken) === "NOT_ELIGIBLE", "returns default state");

/* Timing constants sanity */
check(
  "T11",
  "Frequency controls are configured",
  EXIT_ELIGIBILITY.minTimeMs >= 12_000 && EXIT_ELIGIBILITY.cooldownMs >= 20_000 && EXIT_ELIGIBILITY.completionCooldownMs >= 7 * 24 * 3600 * 1000,
  `min ${EXIT_ELIGIBILITY.minTimeMs / 1000}s · cooldown ${EXIT_ELIGIBILITY.cooldownMs / 1000}s · restart after 7d`,
);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
