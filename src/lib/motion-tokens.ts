/** Shared timing and easing for UI motion. Keep effects short, calm, and non-blocking. */
export const MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  duration: {
    fast: 0.18,
    standard: 0.28,
    reveal: 0.62,
  },
  stagger: {
    compact: 0.045,
    standard: 0.07,
  },
  distance: {
    subtle: 6,
    reveal: 12,
  },
} as const;
