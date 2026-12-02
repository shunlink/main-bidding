/** Shared motion timing and easing for ShunLink consoles (Motion + CSS). */

export const easeStandard = [0.22, 1, 0.36, 1] as const;
export const easeOut = [0.16, 1, 0.3, 1] as const;

export const durMicro = 0.18;
export const durUI = 0.38;
export const durEntrance = 0.48;
export const durRoute = 0.42;

export const staggerItem = 0.06;
export const staggerCap = 6;

export function staggerDelay(index: number): number {
  return Math.min(index, staggerCap) * staggerItem;
}

export const transitionEntrance = {
  duration: durEntrance,
  ease: easeStandard,
} as const;

export const transitionUI = {
  duration: durUI,
  ease: easeStandard,
} as const;

export const transitionMicro = {
  duration: durMicro,
  ease: easeOut,
} as const;

export const transitionListItem = {
  duration: durUI,
  ease: easeStandard,
} as const;