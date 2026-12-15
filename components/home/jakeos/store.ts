import { useSyncExternalStore } from "react";

/*
 * The JakeOS menu bar is the home page's site header, so it renders outside
 * <main>, away from the desktop it controls. This small store connects them:
 * JakeOS publishes its state and registers what the bar's buttons do.
 */

export type TourState = "idle" | "auto" | "paused" | "manual" | "done";

export type OsState = {
  /** Frontmost app, shown in bold after the wordmark */
  app: string;
  active: number;
  overview: boolean;
  tour: TourState;
  /** The desktop is at least half on screen */
  heroIn: boolean;
  /** JakeOS is mounted and its controls work */
  ready: boolean;
};

type Actions = { space: (i: number) => void; overview: () => void; tour: () => void };

const INITIAL: OsState = { app: "Finder", active: 0, overview: false, tour: "idle", heroIn: true, ready: false };

let state = INITIAL;
let actions: Actions | null = null;
const listeners = new Set<() => void>();

export const osStore = {
  get: () => state,
  set(patch: Partial<OsState>) {
    const keys = Object.keys(patch) as (keyof OsState)[];
    if (keys.every((k) => patch[k] === state[k])) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  reset() {
    state = INITIAL;
    actions = null;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  bind(a: Actions) {
    actions = a;
  },
  space: (i: number) => actions?.space(i),
  overview: () => actions?.overview(),
  tour: () => actions?.tour(),
};

export function useOs() {
  return useSyncExternalStore(osStore.subscribe, osStore.get, () => INITIAL);
}
