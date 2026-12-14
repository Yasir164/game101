import type { Element } from '../battle/types';

export const WIDTH = 1280;
export const HEIGHT = 720;
/** Where the text panel at the bottom starts. */
export const PANEL_TOP = 460;

export const COLOURS = {
  text: '#f4efe4',
  muted: '#9aa5bf',
  highlight: '#ffd27a',
  danger: '#ff8f8f',
} as const;

export const FILLS = {
  panel: 0x1d2338,
  track: 0x2f3854,
  health: 0x6fcf8e,
  resolve: 0xe6c35c,
  hardened: 0xe0785a,
  guard: 0xf4efe4,
} as const;

export const ELEMENT_FILLS: Record<Element, number> = {
  flame: 0xff9d4d,
  shade: 0xa58bff,
  tide: 0x4db8e8,
};

export function textStyle(size: number, colour: string = COLOURS.text) {
  return { fontFamily: 'Segoe UI, system-ui, sans-serif', fontSize: `${size}px`, color: colour };
}

const CONFIRM_KEYS = ['Enter', 'NumpadEnter', 'Space', 'KeyZ'];
const BACK_KEYS = ['Escape', 'Backspace', 'KeyX'];
const UP_KEYS = ['ArrowUp', 'KeyW'];
const DOWN_KEYS = ['ArrowDown', 'KeyS'];

export type Press = 'confirm' | 'back' | 'up' | 'down';

/** Turns a key into what it means in the game, or null if it means nothing. */
export function pressOf(event: KeyboardEvent): Press | null {
  if (UP_KEYS.includes(event.code)) return 'up';
  if (DOWN_KEYS.includes(event.code)) return 'down';
  // Holding a key may scroll through a list, but must not confirm twice.
  if (event.repeat) return null;
  if (CONFIRM_KEYS.includes(event.code)) return 'confirm';
  if (BACK_KEYS.includes(event.code)) return 'back';
  return null;
}
