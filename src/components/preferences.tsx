"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Accessibility,
  BookOpen,
  Check,
  ChevronDown,
  Contrast,
  Link2,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Type,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type ThemeChoice = "light" | "dark" | "system";
type TextScale = "default" | "large" | "xlarge";

type Preferences = {
  theme: ThemeChoice;
  motion: "full" | "reduced";
  scale: TextScale;
  contrast: "default" | "high";
  links: "default" | "underline";
  font: "default" | "readable";
  spacing: "default" | "relaxed";
};

const DEFAULTS: Preferences = {
  theme: "system",
  motion: "full",
  scale: "default",
  contrast: "default",
  links: "default",
  font: "default",
  spacing: "default",
};

const SCALE_STEPS: TextScale[] = ["default", "large", "xlarge"];
const SCALE_PX: Record<TextScale, string> = { default: "", large: "17.5px", xlarge: "19px" };
const SCALE_LABEL: Record<TextScale, string> = { default: "100%", large: "112%", xlarge: "124%" };

const STORAGE_KEY = "tp-preferences";
const MOTION_EVENT = "tp:motionchange";

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

const PreferencesContext = React.createContext<{
  prefs: Preferences;
  setPref: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  reset: () => void;
  resolvedTheme: "light" | "dark";
} | null>(null);

export function usePreferences() {
  const context = React.useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used inside PreferencesProvider");
  return context;
}

/**
 * Reduced-motion preference used by every animated component: the operating
 * system setting OR the visitor's explicit choice in the accessibility panel.
 */
export function useReducedMotionPref() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () =>
      setReduced(document.documentElement.dataset.motion === "reduced" || media.matches);
    const frame = requestAnimationFrame(read);
    window.addEventListener(MOTION_EVENT, read);
    media.addEventListener("change", read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(MOTION_EVENT, read);
      media.removeEventListener("change", read);
    };
  }, []);

  return reduced;
}

function readStored(): Preferences {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      theme: parsed.theme === "light" || parsed.theme === "dark" ? parsed.theme : "system",
      motion: parsed.motion === "reduced" ? "reduced" : "full",
      scale: SCALE_STEPS.includes(parsed.scale as TextScale) ? (parsed.scale as TextScale) : "default",
      contrast: parsed.contrast === "high" ? "high" : "default",
      links: parsed.links === "underline" ? "underline" : "default",
      font: parsed.font === "readable" ? "readable" : "default",
      spacing: parsed.spacing === "relaxed" ? "relaxed" : "default",
    };
  } catch {
    return DEFAULTS;
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = React.useState<Preferences>(DEFAULTS);
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">("light");

  // Load stored preferences after mount (the inline head script already applied them pre-paint).
  React.useEffect(() => {
    const stored = readStored();
    const raf = requestAnimationFrame(() => setPrefs(stored));
    return () => cancelAnimationFrame(raf);
  }, []);

  const apply = React.useCallback((next: Preferences) => {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = next.theme === "dark" || (next.theme === "system" && systemDark);

    root.classList.toggle("dark", isDark);
    root.dataset.theme = isDark ? "dark" : "light";
    root.dataset.motion = next.motion === "reduced" ? "reduced" : "full";
    root.dataset.scale = next.scale;
    root.dataset.contrast = next.contrast;
    root.dataset.links = next.links;
    root.dataset.font = next.font;
    root.dataset.spacing = next.spacing;
    root.style.fontSize = SCALE_PX[next.scale];

    // Defer the React state update out of the synchronous effect body.
    queueMicrotask(() => {
      setResolvedTheme(isDark ? "dark" : "light");
      window.dispatchEvent(new Event(MOTION_EVENT));
    });
  }, []);

  React.useEffect(() => {
    apply(prefs);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable — preferences still apply for this session */
    }
  }, [prefs, apply]);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readStored().theme === "system") apply(readStored());
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [apply]);

  const setPref = React.useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((current) => ({ ...current, [key]: value }));
  }, []);

  const reset = React.useCallback(() => setPrefs({ ...DEFAULTS, theme: "system" }), []);

  return (
    <PreferencesContext.Provider value={{ prefs, setPref, reset, resolvedTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Inline head script — runs before paint, prevents any flash          */
/* ------------------------------------------------------------------ */

export const preferencesBootstrapScript = `
(function(){try{
var s=localStorage.getItem('tp-preferences');var p=s?JSON.parse(s):{};
var t=p.theme||'system';var sys=window.matchMedia('(prefers-color-scheme: dark)').matches;
var dark=t==='dark'||(t==='system'&&sys);
document.documentElement.classList.toggle('dark',dark);
document.documentElement.dataset.theme=dark?'dark':'light';
document.documentElement.dataset.motion=p.motion==='reduced'?'reduced':'full';
var sc=(p.scale==='large'||p.scale==='xlarge')?p.scale:'default';
document.documentElement.dataset.scale=sc;
document.documentElement.dataset.contrast=p.contrast==='high'?'high':'default';
document.documentElement.dataset.links=p.links==='underline'?'underline':'default';
document.documentElement.dataset.font=p.font==='readable'?'readable':'default';
document.documentElement.dataset.spacing=p.spacing==='relaxed'?'relaxed':'default';
if(sc==='large'){document.documentElement.style.fontSize='17.5px';}
if(sc==='xlarge'){document.documentElement.style.fontSize='19px';}
}catch(e){}})();
`;

/* ------------------------------------------------------------------ */
/* Theme toggle                                                        */
/* ------------------------------------------------------------------ */

export function ThemeToggle({ className }: { className?: string }) {
  const { prefs, setPref, resolvedTheme } = usePreferences();
  const next: ThemeChoice = prefs.theme === "light" ? "dark" : prefs.theme === "dark" ? "system" : "light";
  const label = `Colour theme: ${prefs.theme}. Switch to ${next}.`;

  return (
    <button
      type="button"
      onClick={() => setPref("theme", next)}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-line text-heading transition-colors hover:border-evergreen/40 hover:text-accent",
        className,
      )}
    >
      {prefs.theme === "system" ? (
        <Monitor aria-hidden className="size-4" />
      ) : resolvedTheme === "dark" ? (
        <Moon aria-hidden className="size-4" />
      ) : (
        <Sun aria-hidden className="size-4" />
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Accessibility panel                                                 */
/* ------------------------------------------------------------------ */

/** One compact toggle row. Real control state, not decoration. */
function ToggleRow({
  icon,
  label,
  pressed,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:border-evergreen/40"
    >
      <span className="flex items-center gap-2.5 text-[0.84rem] font-semibold text-heading">
        <span className={cn("grid size-7 place-items-center rounded-lg", pressed ? "bg-evergreen text-on-dark" : "bg-sage text-pine")}>
          {icon}
        </span>
        {label}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          pressed ? "bg-evergreen" : "bg-line",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-paper shadow-sm transition-all",
            pressed ? "left-[1.15rem]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}

export function AccessibilityPanel({ dark = false }: { dark?: boolean }) {
  const { prefs, setPref, reset } = usePreferences();
  const [open, setOpen] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [more, setMore] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (panelRef.current?.contains(event.target as Node)) return;
      if (triggerRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const scaleIndex = SCALE_STEPS.indexOf(prefs.scale);
  const changeScale = (direction: -1 | 1) => {
    const next = SCALE_STEPS[Math.min(SCALE_STEPS.length - 1, Math.max(0, scaleIndex + direction))];
    setPref("scale", next);
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="accessibility-panel"
        aria-label="Accessibility settings"
        title="Accessibility settings"
        className={cn(
          "grid size-10 place-items-center rounded-full border transition-colors",
          dark
            ? "border-white/15 text-on-dark hover:border-mint/50 hover:text-mint"
            : "border-line text-heading hover:border-evergreen/40 hover:text-accent",
        )}
      >
        <Accessibility aria-hidden className="size-4" />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="accessibility-panel"
            ref={panelRef}
            role="dialog"
            aria-label="Accessibility settings"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-[calc(100%+10px)] z-[70] w-[300px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-line bg-paper shadow-lift"
          >
            {/* header */}
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="flex items-center gap-2 text-[0.9rem] font-semibold text-heading">
                <Accessibility aria-hidden className="size-4 text-accent" />
                Accessibility
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close accessibility settings"
                className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-heading"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>

            {/* controls */}
            <div className="space-y-1.5 px-3 py-3">
              {/* Text size: increase / decrease */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5">
                <span className="flex items-center gap-2.5 text-[0.84rem] font-semibold text-heading">
                  <span className="grid size-7 place-items-center rounded-lg bg-sage text-pine">
                    <Type aria-hidden className="size-3.5" />
                  </span>
                  Text size
                </span>
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => changeScale(-1)}
                    disabled={scaleIndex === 0}
                    aria-label="Decrease text size"
                    className="grid size-7 place-items-center rounded-lg border border-line text-heading transition-colors hover:border-evergreen/40 disabled:opacity-35"
                  >
                    −
                  </button>
                  <span className="num w-10 text-center text-[0.72rem] font-bold text-accent" aria-live="polite">
                    {SCALE_LABEL[prefs.scale]}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeScale(1)}
                    disabled={scaleIndex === SCALE_STEPS.length - 1}
                    aria-label="Increase text size"
                    className="grid size-7 place-items-center rounded-lg border border-line text-heading transition-colors hover:border-evergreen/40 disabled:opacity-35"
                  >
                    +
                  </button>
                </span>
              </div>

              <ToggleRow
                icon={<Contrast aria-hidden className="size-3.5" />}
                label="High contrast"
                pressed={prefs.contrast === "high"}
                onToggle={() => setPref("contrast", prefs.contrast === "high" ? "default" : "high")}
              />
              <ToggleRow
                icon={<Link2 aria-hidden className="size-3.5" />}
                label="Highlight links"
                pressed={prefs.links === "underline"}
                onToggle={() => setPref("links", prefs.links === "underline" ? "default" : "underline")}
              />
              <ToggleRow
                icon={<BookOpen aria-hidden className="size-3.5" />}
                label="Readable font"
                pressed={prefs.font === "readable"}
                onToggle={() => setPref("font", prefs.font === "readable" ? "default" : "readable")}
              />
              <ToggleRow
                icon={<Accessibility aria-hidden className="size-3.5" />}
                label="Reduce motion"
                pressed={prefs.motion === "reduced"}
                onToggle={() => setPref("motion", prefs.motion === "reduced" ? "full" : "reduced")}
              />

              <button
                type="button"
                onClick={reset}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2.5 text-[0.8rem] font-semibold text-muted transition-colors hover:border-evergreen/40 hover:text-accent"
              >
                <RotateCcw aria-hidden className="size-3.5" /> Reset settings
              </button>
            </div>

            {/* advanced / explanation — collapsed by default */}
            <div className="border-t border-line px-3 py-2">
              <button
                type="button"
                onClick={() => setMore((value) => !value)}
                aria-expanded={more}
                aria-controls="accessibility-more"
                className="flex w-full items-center justify-between gap-2 rounded-lg px-1 py-1.5 text-[0.74rem] font-semibold text-muted hover:text-accent"
              >
                More options and information
                <ChevronDown aria-hidden className={cn("size-3.5 transition-transform", more && "rotate-180")} />
              </button>

              <AnimatePresence initial={false}>
                {more ? (
                  <motion.div
                    id="accessibility-more"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2.5 px-1 pb-2 pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[0.78rem] font-medium text-muted">Colour theme</span>
                        <span className="flex gap-1" role="group" aria-label="Colour theme">
                          {(["light", "dark", "system"] as const).map((option) => (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={prefs.theme === option}
                              onClick={() => setPref("theme", option)}
                              className={cn(
                                "rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold capitalize transition-colors",
                                prefs.theme === option
                                  ? "border-accent bg-accent text-on-dark"
                                  : "border-line text-muted hover:border-evergreen/40",
                              )}
                            >
                              {option}
                            </button>
                          ))}
                        </span>
                      </div>
                      <ToggleRow
                        icon={<Type aria-hidden className="size-3.5" />}
                        label="Relaxed line spacing"
                        pressed={prefs.spacing === "relaxed"}
                        onToggle={() => setPref("spacing", prefs.spacing === "relaxed" ? "default" : "relaxed")}
                      />
                      <p className="text-[0.7rem] leading-relaxed text-faint">
                        Settings apply to this browser only. Your device&apos;s reduced-motion and contrast
                        preferences are respected regardless.{" "}
                        <a href="/accessibility-statement" className="font-semibold text-accent underline-offset-2 hover:underline">
                          Accessibility statement
                        </a>
                        .
                      </p>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export { Check };
