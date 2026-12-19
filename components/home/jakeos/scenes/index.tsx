import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import type { Slots } from "../../../../lib/jakeosSlots";
import type { ReelSlot } from "../../../../lib/media";
import type { SpaceId } from "../data";
import { appAt } from "./kit";
import type { Cue, SceneDef, SceneFactory } from "./types";
import aftereffects from "./AfterEffects";
import claude from "./Claude";
import design from "./Design";
import grokbot from "./GrokBot";
import grokbuild from "./GrokBuild";
import resume from "./Resume";
import xcode from "./Xcode";
import s from "./scenes.module.css";

/*
 * Runs one desktop's scene. Everything on screen is drawn from one clock, `t`,
 * so pausing, resuming and replaying stay in step. The clock only runs while
 * the desktop is the active one and the hero is on screen.
 *
 * - On the tour, a scene plays once, then hands back to the tour.
 * - When the visitor drives, a scene loops after a short hold; JakeOS counts
 *   the plays (onEnd fires at the end of each) and moves on after two.
 * - Only the desktop in front (and the one sliding away) is rendered at all,
 *   plus every desktop while Mission Control is open, as still thumbnails.
 * - With reduced motion, a scene shows its finished state and never moves.
 */

const SCENES: Partial<Record<SpaceId, SceneDef | SceneFactory>> = {
  design,
  xcode,
  claude,
  grokbot,
  grokbuild,
  aftereffects,
  resume,
};

/** Re-render rate while a scene plays */
const FRAME = 1000 / 30;
/** Hold on the finished state before a scene loops */
const HOLD = 3200;

type Props = {
  id: SpaceId;
  active: boolean;
  /** Render this desktop at all (in front, sliding away, or in Mission Control) */
  shown: boolean;
  /** Changes each time a desktop is opened: the active scene starts over */
  playKey: number;
  /** The hero is on screen, the tab is visible and the tour is not paused */
  running: boolean;
  /** The tour is driving (cues move the cursor; the scene plays once) */
  tour: boolean;
  reduced: boolean;
  reels: Partial<Record<ReelSlot, boolean>>;
  slots: Slots;
  onCue: (cue: Cue) => void;
  onEnd: () => void;
  onApp: (name: string) => void;
  /** Mission Control is zooming back in: show the poster, start the video once it lands */
  hold?: boolean;
};

function Host({ id, active, shown, playKey, running, tour, reduced, reels, slots, onCue, onEnd, onApp, hold }: Props) {
  const entry = SCENES[id]!;
  const def = useMemo(() => (typeof entry === "function" ? entry(slots) : entry), [entry, slots]);
  // Before its first visit a desktop shows its finished state (Mission Control thumbnails).
  const [t, setT] = useState(def.duration);
  const tRef = useRef(def.duration);
  const fired = useRef(new Set<number>());
  const ended = useRef(false);
  const lastApp = useRef("");
  const cb = useRef({ onCue, onEnd, onApp });
  cb.current = { onCue, onEnd, onApp };

  // Opened (again): start over, or show the finished state with reduced motion.
  useEffect(() => {
    if (!active) return;
    const start = reduced ? def.duration : 0;
    tRef.current = start;
    setT(start);
    fired.current = new Set();
    ended.current = false;
    lastApp.current = "";
  }, [active, playKey, reduced, def]);

  // The clock.
  useEffect(() => {
    if (!active || !running || reduced) return;
    let raf = 0;
    let last = performance.now();
    let since = FRAME;
    const frame = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      let next = tRef.current + dt;

      def.cues.forEach((c, k) => {
        if (next >= c.at && !fired.current.has(k)) {
          fired.current.add(k);
          if (tour) cb.current.onCue(c);
        }
      });

      if (next >= def.duration) {
        if (!ended.current) {
          ended.current = true;
          cb.current.onEnd();
        }
        if (tour) {
          next = def.duration;
        } else if (next >= def.duration + HOLD) {
          next = 0;
          fired.current = new Set();
          ended.current = false;
        }
      }

      tRef.current = next;
      since += dt;
      if (since >= FRAME) {
        since = 0;
        setT(next);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, running, reduced, tour, def]);

  // Tell the menu bar which app is in front.
  useEffect(() => {
    if (!active) return;
    const name = appAt(def.apps, Math.min(t, def.duration));
    if (name !== lastApp.current) {
      lastApp.current = name;
      cb.current.onApp(name);
    }
  }, [active, t, def]);

  if (!shown) return null;
  const Comp = def.Comp;
  return (
    <div className={s.scene}>
      <Comp
        t={Math.min(t, def.duration)}
        playing={active && running && !reduced}
        live={active && !hold}
        reels={reels}
        slots={slots}
      />
    </div>
  );
}

/** Inactive desktops ignore new play keys and callbacks, so only the active one re-renders. */
export const SceneHost = memo(
  Host,
  (a, b) =>
    a.id === b.id &&
    a.active === b.active &&
    a.shown === b.shown &&
    a.slots === b.slots &&
    (a.active ? a.playKey : 0) === (b.active ? b.playKey : 0) &&
    a.running === b.running &&
    (a.active && !!a.hold) === (b.active && !!b.hold) &&
    a.tour === b.tour &&
    a.reduced === b.reduced &&
    a.reels === b.reels,
);
