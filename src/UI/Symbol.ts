import { Container, Graphics, Sprite, Text } from "pixi.js";
import type { Spine } from "@esotericsoftware/spine-pixi-v8";
import { StakeBoardSymbol } from "../Data/StakePlayResponse";
import { SymbolDef, symbolDef } from "../Data/GameConfig";
import { tex } from "./Textures";
import { Tweens, Ease } from "../core/Tween";
import { makeTitle } from "./Widgets";
import {
  acquireSpine,
  fitSpine,
  hasAnimation,
  playOnce,
  releaseSpine,
  type RigKey,
} from "./SpineRig";

/** Share of the cell the symbol art fills. */
const ART_FILL = 0.92;

/**
 * One reel cell: static art, plus the symbol's Spine rig when it has one (as in the prototype:
 * high symbols and the Wild idle on the board; low symbols and the Scatter show their art at rest
 * and play their rig when they win, land or trigger). Rig instances are pooled.
 */
export default class SymbolView extends Container {
  /** Scaled by pulse / explode; holds everything drawn for the symbol. */
  private art = new Container();
  readonly sprite = new Sprite();
  private underlay = new Sprite();
  private spine: Spine | null = null;
  private spineKey: RigKey | null = null;
  private winFrame = new Graphics();
  private multiplierLabel: Text;
  data: StakeBoardSymbol = { name: "" };
  def: SymbolDef | null = null;
  private cellSize = 200;

  constructor(cellSize: number) {
    super();
    this.sprite.anchor.set(0.5);
    this.underlay.anchor.set(0.5);
    this.underlay.visible = false;
    this.multiplierLabel = makeTitle("", 56, 0xffe066);
    this.multiplierLabel.visible = false;
    this.art.addChild(this.underlay, this.sprite);
    this.addChild(this.winFrame, this.art, this.multiplierLabel);
    this.resize(cellSize);
  }

  resize(cellSize: number) {
    this.cellSize = cellSize;
    this.fitArt();
    this.winFrame.clear();
    const s = cellSize * 0.94;
    this.winFrame
      .roundRect(-s / 2, -s / 2, s, s, 18)
      .fill({ color: 0xffd54a, alpha: 0.16 });
    this.winFrame
      .roundRect(-s / 2, -s / 2, s, s, 18)
      .stroke({ color: 0xffd54a, width: 6 });
    this.winFrame.visible = false;
    this.multiplierLabel.position.set(cellSize * 0.22, cellSize * 0.28);
  }

  private fitSprite(sprite: Sprite) {
    const t = sprite.texture;
    if (!t || t.width <= 1) return;
    sprite.scale.set((this.cellSize * ART_FILL) / Math.max(t.width, t.height));
  }

  private fitArt() {
    this.fitSprite(this.sprite);
    this.fitSprite(this.underlay);
    if (this.spine && this.spineKey) {
      const box = this.cellSize * ART_FILL;
      fitSpine(this.spine, this.spineKey, box, box, this.def?.fit ?? 1);
    }
  }

  setSymbol(data: StakeBoardSymbol) {
    this.data = data ?? { name: "" };
    const mult = this.getMultiplierValue();
    this.def = symbolDef(this.data.name, mult);
    this.showStatic(this.def.frame, this.def.underlay);
    this.multiplierLabel.text = mult > 1 ? `x${mult}` : "";
    this.multiplierLabel.visible = mult > 1;
    this.reset();
  }

  /** Static art only (the blurred spin strip and placeholder cells). */
  setFrame(frame: string) {
    this.def = null;
    this.showStatic(frame);
  }

  private showStatic(frame: string, underlay?: string) {
    this.releaseRig();
    this.sprite.texture = tex(frame);
    this.sprite.visible = true;
    this.underlay.visible = !!underlay;
    if (underlay) this.underlay.texture = tex(underlay);
    this.fitArt();
  }

  // -------------------------------------------------------------------------------------------
  // Rig
  // -------------------------------------------------------------------------------------------

  /** Puts the symbol's rig in the cell (static art hidden). Null when it has none or it failed. */
  private ensureRig(): Spine | null {
    const rig = this.def?.rig;
    if (!rig) return null;
    if (this.spine && this.spineKey === rig) return this.spine;
    this.releaseRig();
    const spine = acquireSpine(rig);
    if (!spine) return null;
    this.spine = spine;
    this.spineKey = rig;
    this.art.addChild(spine);
    this.sprite.visible = false;
    this.fitArt();
    return spine;
  }

  private releaseRig() {
    if (this.spine && this.spineKey) releaseSpine(this.spineKey, this.spine);
    this.spine = null;
    this.spineKey = null;
    this.sprite.visible = true;
  }

  /** Rest state: the idle loop (random phase so neighbours do not move in step), else the static art. */
  private toRest() {
    const idle = this.def?.idle;
    if (!idle) {
      this.releaseRig();
      return;
    }
    const spine = this.ensureRig();
    if (!spine) return;
    if (spine.state.getCurrent(0)?.animation?.name === idle) return;
    if (!hasAnimation(spine, idle)) return;
    const entry = spine.state.setAnimation(0, idle, true);
    entry.trackTime = Math.random() * entry.animationEnd;
  }

  /** Plays a rig animation once, then returns to idle (or holds its last pose until `reset`). */
  private play(anim: string | undefined): Promise<boolean> {
    if (!anim) return Promise.resolve(false);
    const spine = this.ensureRig();
    if (!spine) return Promise.resolve(false);
    return playOnce(spine, anim, this.def?.idle);
  }

  /** True when the symbol's own rig animation stands in for the generic frame + pulse. */
  private hasRigAnim(anim: string | undefined) {
    return !!anim && !!this.def?.rig && !!this.ensureRig();
  }

  // -------------------------------------------------------------------------------------------

  get isScatter() {
    return !!this.data?.scatter || !!this.def?.scatter;
  }

  getMultiplierValue(): number {
    return this.data?.multiplier ?? 0;
  }

  /** Clears win/tint/animation state. */
  reset() {
    Tweens.killTweensOf(this.art.scale);
    Tweens.killTweensOf(this);
    this.winFrame.visible = false;
    this.art.tint = 0xffffff;
    this.art.scale.set(1);
    this.alpha = 1;
    if (this.def) this.toRest();
    this.fitArt();
  }

  setDimmed(flag: boolean) {
    this.art.tint = flag ? 0x555566 : 0xffffff;
  }

  /** Win highlight: the rig's win animation, or frame + pulse for symbols without one. */
  showWin(loop = true) {
    this.setDimmed(false);
    if (this.hasRigAnim(this.def?.win)) {
      void this.play(this.def!.win);
      return;
    }
    this.winFrame.visible = true;
    this.pulse(loop ? 3 : 1, 1.12);
  }

  hideWin() {
    this.winFrame.visible = false;
    Tweens.killTweensOf(this.art.scale);
    this.art.scale.set(1);
  }

  /** Bonus trigger celebration (Scatter: `win_01`, looped while the trigger is shown). */
  animateScatter() {
    this.setDimmed(false);
    const trigger = this.def?.trigger;
    if (this.hasRigAnim(trigger) && hasAnimation(this.spine!, trigger)) {
      this.spine!.state.setAnimation(0, trigger!, true);
      return;
    }
    this.winFrame.visible = true;
    this.pulse(4, 1.25);
  }

  /** Called once the symbol has landed (Scatter: `win_02`). */
  playLand() {
    if (this.def?.land) void this.play(this.def.land);
  }

  private pulse(times: number, amount: number) {
    Tweens.killTweensOf(this.art.scale);
    this.art.scale.set(1);
    const step = (n: number) => {
      if (n <= 0 || this.destroyed) return;
      Tweens.to(
        this.art.scale,
        { x: amount, y: amount },
        {
          duration: 0.25,
          ease: Ease.quadOut,
          onComplete: () =>
            Tweens.to(
              this.art.scale,
              { x: 1, y: 1 },
              {
                duration: 0.25,
                ease: Ease.quadIn,
                onComplete: () => step(n - 1),
              },
            ),
        },
      );
    };
    step(times);
  }

  /** Multiplier symbol reveal (free spins). */
  playMultiplierRevealAnimation(onComplete?: () => void) {
    this.multiplierLabel.visible = true;
    this.multiplierLabel.scale.set(0);
    Tweens.to(
      this.multiplierLabel.scale,
      { x: 1.4, y: 1.4 },
      {
        duration: 0.3,
        ease: Ease.backOut,
        onComplete: () =>
          Tweens.to(
            this.multiplierLabel.scale,
            { x: 1, y: 1 },
            { duration: 0.2, onComplete },
          ),
      },
    );
    if (this.def?.win) void this.play(this.def.win);
  }

  /** Explosion used by tumbles. */
  explode(): Promise<void> {
    this.winFrame.visible = false;
    Tweens.to(this.art.scale, { x: 1.3, y: 1.3 }, { duration: 0.18 });
    return Tweens.toAsync(this, { alpha: 0 }, { duration: 0.25, delay: 0.1 });
  }

  get multiplierText() {
    return this.multiplierLabel;
  }

  destroy(options?: Parameters<Container["destroy"]>[0]) {
    // Back to the pool first, so destroying the cell does not destroy a shared rig instance.
    this.releaseRig();
    super.destroy(options);
  }
}
