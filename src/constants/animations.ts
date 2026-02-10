// Animation constants to avoid magic numbers
export const ANIMATION_DURATIONS = {
  fast: 0.4,
  normal: 0.6,
  slow: 0.8,
} as const;

export const ANIMATION_DELAYS = {
  none: 0,
  short: 0.15,
  normal: 0.3,
  long: 0.5,
} as const;

export const ANIMATION_VARIANTS = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slideUp: {
    hidden: { opacity: 0, y: 0 },
    visible: { opacity: 1, y: 0 },
  },
  slideLeft: {
    hidden: { opacity: 0, x: 0 },
    visible: { opacity: 1, x: 0 },
  },
  slideRight: {
    hidden: { opacity: 0, x: 0 },
    visible: { opacity: 1, x: 0 },
  },
} as const;

export const THREE_ANIMATION_SPEEDS = {
  rotation: {
    x: 1 / 20,
    y: 1 / 25,
  },
  particles: {
    slow: 0.2,
    normal: 0.3,
    fast: 0.8,
  },
} as const;