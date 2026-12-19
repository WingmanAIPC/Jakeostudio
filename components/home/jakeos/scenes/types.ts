import type { ComponentType } from "react";
import type { Slots } from "../../../../lib/jakeosSlots";
import type { ReelSlot } from "../../../../lib/media";

/** The tour cursor goes to `[data-os="to"]` at `at` ms into the scene, and clicks if asked. */
export type Cue = { at: number; to: string; click?: boolean };

export type SceneProps = {
  /** Milliseconds into the scene. Everything on screen is a function of this. */
  t: number;
  /** The scene is on screen and its clock is running (videos may play) */
  playing: boolean;
  /** This desktop is the one in front: it may hold live video. Others show posters. */
  live: boolean;
  reels: Partial<Record<ReelSlot, boolean>>;
  slots: Slots;
};

export type SceneDef = {
  duration: number;
  cues: Cue[];
  /** Frontmost app over time, for the menu bar: [ms, name] */
  apps: [number, string][];
  Comp: ComponentType<SceneProps>;
};

/** A scene whose length and cues depend on which recordings exist. */
export type SceneFactory = (slots: Slots) => SceneDef;
