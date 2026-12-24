// Importing the runtime registers its skeleton/atlas loaders with Pixi's Assets.
import {
  BlendMode,
  MeshAttachment,
  MixBlend,
  MixDirection,
  Physics,
  RegionAttachment,
  Skeleton,
  Spine,
  type SkeletonData,
} from "@esotericsoftware/spine-pixi-v8";
import { Assets } from "pixi.js";

/**
 * The Spine rigs delivered with the game (raw-assets/spines{m}). They are Spine 4.1.24 exports
 * played by the 4.2 runtime (spine-pixi-v8); every rig was checked to load and animate.
 *
 * `bounds` says which part of a rig is fitted to its box, as in the prototype:
 *   string[] — those attachments (e.g. the card frame of a high symbol)
 *   "body"   — every normal-blend attachment that is not a glow / ray / sparkle
 *   "all"    — everything
 * `hide` removes attachments whose name matches, every frame (e.g. the placeholder amount
 * baked into the win messages, or the card behind Frankie when he is a Monster Wild).
 */
export interface RigDef {
  skeleton: string;
  atlas: string;
  bounds: string[] | "body" | "all";
  hide?: RegExp;
}

const SYM = "spines/symbols/";

export const RIGS = {
  logo: {
    skeleton: "spines/game_logo/game_logo.json",
    atlas: "spines/game_logo/game_logo.atlas",
    bounds: "all",
  },
  winMessages: {
    skeleton: "spines/win_messages/win_messages.json",
    atlas: "spines/win_messages/win_messages.atlas",
    bounds: "all",
    hide: /^(\$.*|color_lookup_copy_big)$/,
  },
  HP1: {
    skeleton: `${SYM}HP1/HP1.json`,
    atlas: `${SYM}HP1/HP1.atlas`,
    bounds: ["frame_front"],
  },
  /** Frankie as the Monster Wild: the HP1 rig with its card hidden, sitting in the Wild frame. */
  MonsterWild: {
    skeleton: `${SYM}HP1/HP1.json`,
    atlas: `${SYM}HP1/HP1.atlas`,
    bounds: ["hair", "jacket", "guitar_mm", "head", "left_shoulder_cone"],
    hide: /^(bg|rays.*|frame.*|bounding_box)$/,
  },
  HP2: {
    skeleton: `${SYM}HP2/HP2.json`,
    atlas: `${SYM}HP2/HP2.atlas`,
    bounds: ["frame"],
  },
  HP3: {
    skeleton: `${SYM}HP3/HP3.json`,
    atlas: `${SYM}HP3/HP3.atlas`,
    bounds: ["frame _front"],
  },
  LP_01: {
    skeleton: `${SYM}LP_01/LP_01.json`,
    atlas: `${SYM}LP_01/LP_01.atlas`,
    bounds: "body",
  },
  LP_02: {
    skeleton: `${SYM}LP_02/LP_02.json`,
    atlas: `${SYM}LP_02/LP_02.atlas`,
    bounds: "body",
  },
  LP_03: {
    skeleton: `${SYM}LP_03/LP_03.json`,
    atlas: `${SYM}LP_03/LP_03.atlas`,
    bounds: "body",
  },
  LP_04: {
    skeleton: `${SYM}LP_04/LP_04.json`,
    atlas: `${SYM}LP_04/LP_04.atlas`,
    bounds: "body",
  },
  LP_05: {
    skeleton: `${SYM}LP_05/LP_05.json`,
    atlas: `${SYM}LP_05/LP_05.atlas`,
    bounds: "body",
  },
  Wild: {
    skeleton: `${SYM}Wild/Wild.json`,
    atlas: `${SYM}Wild/Wild.atlas`,
    bounds: ["frame"],
  },
  Scatter: {
    skeleton: `${SYM}Scatter/Scatter.json`,
    atlas: `${SYM}Scatter/Scatter.atlas`,
    bounds: "body",
  },
} satisfies Record<string, RigDef>;

export type RigKey = keyof typeof RIGS;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const NOGLOW =
  /glow|ray|sparkle|shimmer|effect|shine|halftone|particle|thunder|star|beam|spark|bolt|electric|smoke/i;

const failed = new Set<RigKey>();

/** A new instance of `key`, or null when its files are not loaded (callers fall back to static art). */
export function makeSpine(key: RigKey): Spine | null {
  const rig: RigDef = RIGS[key];
  if (failed.has(key)) return null;
  if (!Assets.cache.has(rig.skeleton) || !Assets.cache.has(rig.atlas)) {
    console.warn(`[spine] rig "${key}" is not loaded`);
    failed.add(key);
    return null;
  }
  try {
    const spine = Spine.from({ skeleton: rig.skeleton, atlas: rig.atlas });
    if (rig.hide) {
      const hide = rig.hide;
      // After the animation is applied and before world transforms: the hidden parts never draw.
      spine.beforeUpdateWorldTransforms = (s) =>
        hideAttachments(s.skeleton, hide);
    }
    return spine;
  } catch (e) {
    console.warn(`[spine] rig "${key}" failed to build`, e);
    failed.add(key);
    return null;
  }
}

export function hasAnimation(spine: Spine, name: string | undefined) {
  return !!name && !!spine.skeleton.data.findAnimation(name);
}

function hideAttachments(skeleton: Skeleton, hide: RegExp) {
  for (const slot of skeleton.slots) {
    const a = slot.getAttachment();
    if (a && hide.test(a.name)) slot.setAttachment(null);
  }
}

const VERTS = new Float32Array(8192);

/** Extends `acc` with the world-space vertices of every attachment that passes `keep`. */
function accumulate(
  skeleton: Skeleton,
  keep: (name: string, normalBlend: boolean) => boolean,
  acc: { x0: number; y0: number; x1: number; y1: number },
  minAlpha = 0,
) {
  for (const slot of skeleton.drawOrder) {
    const a = slot.getAttachment();
    if (!a || slot.color.a < minAlpha) continue;
    let n = 0;
    if (a instanceof RegionAttachment) {
      if (!keep(a.name, slot.data.blendMode === BlendMode.Normal)) continue;
      a.computeWorldVertices(slot, VERTS, 0, 2);
      n = 8;
    } else if (a instanceof MeshAttachment) {
      if (!keep(a.name, slot.data.blendMode === BlendMode.Normal)) continue;
      n = a.worldVerticesLength;
      if (n > VERTS.length) continue;
      a.computeWorldVertices(slot, 0, n, VERTS, 0, 2);
    } else continue;
    for (let i = 0; i < n; i += 2) {
      acc.x0 = Math.min(acc.x0, VERTS[i]);
      acc.x1 = Math.max(acc.x1, VERTS[i]);
      acc.y0 = Math.min(acc.y0, VERTS[i + 1]);
      acc.y1 = Math.max(acc.y1, VERTS[i + 1]);
    }
  }
}

function filterFor(rig: RigDef) {
  const mode = rig.bounds;
  return (name: string, normalBlend: boolean) => {
    if (rig.hide?.test(name)) return false;
    if (mode === "all") return true;
    if (mode === "body") return normalBlend && !NOGLOW.test(name);
    return mode.includes(name);
  };
}

const boundsCache = new Map<string, Rect>();

/**
 * Skeleton-space box of the rig part named by its `bounds`, in the setup pose — or, with `anim`,
 * over 11 samples of that animation (for rigs whose setup pose is empty, such as the logo).
 * Cached per rig + animation.
 */
export function rigBounds(
  key: RigKey,
  data: SkeletonData,
  anim?: string,
): Rect {
  const id = `${key}|${anim ?? ""}`;
  const cached = boundsCache.get(id);
  if (cached) return cached;
  const rig: RigDef = RIGS[key];
  const keep = filterFor(rig);
  const sk = new Skeleton(data);
  const acc = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const sample = (animation = anim ? data.findAnimation(anim) : null) => {
    if (!animation) {
      sk.setToSetupPose();
      if (rig.hide) hideAttachments(sk, rig.hide);
      sk.updateWorldTransform(Physics.none);
      accumulate(sk, keep, acc);
      return;
    }
    for (let i = 0; i <= 10; i++) {
      sk.setToSetupPose();
      animation.apply(
        sk,
        0,
        (animation.duration * i) / 10,
        false,
        [],
        1,
        MixBlend.setup,
        MixDirection.mixIn,
      );
      if (rig.hide) hideAttachments(sk, rig.hide);
      sk.updateWorldTransform(Physics.none);
      accumulate(sk, keep, acc);
    }
  };
  sample();
  // A setup pose with nothing in it (logo, win messages): sample the first animation instead.
  if (!isFinite(acc.x0) && data.animations[0]) sample(data.animations[0]);
  const rect = isFinite(acc.x0)
    ? { x: acc.x0, y: acc.y0, w: acc.x1 - acc.x0, h: acc.y1 - acc.y0 }
    : { x: -100, y: -100, w: 200, h: 200 };
  boundsCache.set(id, rect);
  return rect;
}

/** Scales and offsets `spine` (inside its parent) so its rig bounds fill a `w`×`h` box centred on (cx, cy). */
export function fitSpine(
  spine: Spine,
  key: RigKey,
  w: number,
  h: number,
  fit = 1,
  anim?: string,
  cx = 0,
  cy = 0,
) {
  const b = rigBounds(key, spine.skeleton.data, anim);
  const s = Math.min(w / b.w, h / b.h) * fit;
  spine.scale.set(s);
  spine.position.set(cx - (b.x + b.w / 2) * s, cy - (b.y + b.h / 2) * s);
  return s;
}

/** Current box (skeleton space) of the named attachments of a live instance, or null if none is showing. */
export function attachmentRect(spine: Spine, names: string[]): Rect | null {
  const acc = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  accumulate(spine.skeleton, (n) => names.includes(n), acc, 0.05);
  return isFinite(acc.x0)
    ? { x: acc.x0, y: acc.y0, w: acc.x1 - acc.x0, h: acc.y1 - acc.y0 }
    : null;
}

/**
 * Plays `anim` once on track 0 (then loops `then`, if given). Resolves when it completes, or at
 * once with false when the rig has no such animation.
 */
export function playOnce(
  spine: Spine,
  anim: string,
  then?: string,
): Promise<boolean> {
  if (!hasAnimation(spine, anim)) return Promise.resolve(false);
  return new Promise((resolve) => {
    const entry = spine.state.setAnimation(0, anim, false);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(true);
    };
    entry.listener = { complete: finish, interrupt: finish, dispose: finish };
    if (hasAnimation(spine, then)) spine.state.addAnimation(0, then!, true, 0);
  });
}

// ---------------------------------------------------------------------------------------------
// Pool: symbols swap rigs constantly (every spin, every tumble), so instances are reused.
// ---------------------------------------------------------------------------------------------

const pool = new Map<RigKey, Spine[]>();

export function acquireSpine(key: RigKey): Spine | null {
  const spine = pool.get(key)?.pop() ?? makeSpine(key);
  if (spine) {
    spine.autoUpdate = true;
    spine.visible = true;
    spine.alpha = 1;
  }
  return spine;
}

export function releaseSpine(key: RigKey, spine: Spine) {
  spine.removeFromParent();
  spine.state.clearTracks();
  spine.skeleton.setToSetupPose();
  spine.autoUpdate = false;
  let list = pool.get(key);
  if (!list) pool.set(key, (list = []));
  list.push(spine);
}
