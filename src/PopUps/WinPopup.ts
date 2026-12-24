import { Graphics, Text, Ticker } from "pixi.js";
import type { Spine } from "@esotericsoftware/spine-pixi-v8";
import PopUpBase from "../utils/PopUps/PopUpBase";
import { COLORS, makeTitle, ValueAnimator } from "../UI/Widgets";
import { Tweens, Ease, delay } from "../core/Tween";
import { money } from "../UI/Format";
import { GameApp } from "../core/GameApp";
import {
  attachmentRect,
  fitSpine,
  hasAnimation,
  makeSpine,
  playOnce,
} from "../UI/SpineRig";
import {
  Events,
  PopUps,
  PopUpType,
  QUEUEACTIONEND,
  QUEUE_PRIORITY,
  SFX,
  Sounds,
  WinAnimTitles,
} from "../Data/GameConstants";
import { WinAnims } from "../Data/GameConfig";

type Tier = "big" | "mega" | "super";

/** The delivered rig has big / mega / super; epic and max use super (no MAX WIN rig was delivered). */
const TIERS: Record<number, Tier> = {
  [WinAnims.NICE]: "big",
  [WinAnims.OMG]: "mega",
  [WinAnims.SUPER]: "super",
  [WinAnims.FANTASTIC]: "super",
  [WinAnims.MAX]: "super",
};

/** Plate attachments the amount sits on (prototype `track.att`). */
const PLATE = ["base", "base_mega", "base4"];
const AMOUNT_COLORS: Record<Tier, number> = {
  big: 0xeef0ff,
  mega: 0xe8f6ff,
  super: 0xfff3e0,
};

const AMOUNT_FONT = 110;

/** Prototype timings (seconds). */
const COUNT_DELAY = 0.35;
const COUNT_TIME = 1.9;
const AUTO_CLOSE = 4.2;
const OUTRO_MAX = 1.3;

/**
 * Big / Mega / Super win (prototype `winMessageSpine`): the `win_messages` rig plays
 * `<tier>_win_intro` → `_loop` with the amount counted up on its plate. The first tap finishes the
 * count, the next one (or the 4.2 s timer) plays `_outro` and releases the BIGWIN queue task.
 * Falls back to a text title if the rig did not load.
 */
export default class WinPopup extends PopUpBase {
  private spine: Spine | null = null;
  private tier: Tier = "big";
  private title: Text;
  private amountLabel: Text;
  private amount: ValueAnimator;
  private rays = new Graphics();
  private timers: ReturnType<typeof setTimeout>[] = [];
  private closed = false;
  private winAmount = 0;
  private counted = false;
  private onSpace = () => this.onContinueClick();
  private track = () => this.trackAmount();

  protected build(): void {
    this.spine = makeSpine("winMessages");

    // Text fallback (no rig).
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.rays
        .moveTo(0, 0)
        .lineTo(Math.cos(a - 0.08) * 700, Math.sin(a - 0.08) * 700);
      this.rays
        .lineTo(Math.cos(a + 0.08) * 700, Math.sin(a + 0.08) * 700)
        .lineTo(0, 0);
    }
    this.rays.fill({ color: COLORS.gold, alpha: 0.12 });
    this.title = makeTitle("BIG WIN", 150);
    this.title.y = -120;

    this.amountLabel = makeTitle(money(0), AMOUNT_FONT, COLORS.white);
    this.amountLabel.y = 70;
    this.amount = new ValueAnimator(this.amountLabel, (v) => money(v));

    if (this.spine) this.content.addChild(this.spine, this.amountLabel);
    else this.content.addChild(this.rays, this.title, this.amountLabel);

    this.dim.on("pointertap", () => this.onContinueClick());
    this.content.eventMode = "static";
    this.content.on("pointertap", () => this.onContinueClick());
  }

  layout(isPortrait: boolean) {
    super.layout(isPortrait);
    this.fitRig();
  }

  /** Prototype: fit 0.8 of the stage in landscape, 1.0 in portrait, on the loop's bounds. */
  private fitRig() {
    if (!this.spine) return;
    const d = GameApp.design;
    const fit = GameApp.isPortrait ? 1 : 0.8;
    fitSpine(
      this.spine,
      "winMessages",
      d.width * 0.94,
      d.height * 0.92,
      fit,
      `${this.tier}_win_loop`,
    );
  }

  protected onShow(): void {
    super.onShow();
    if (this.data == null) return;
    this.clearTimers();
    this.closed = false;
    const { index, winAmount } = this.data as {
      index: number;
      winAmount: number;
    };
    this.winAmount = winAmount;
    this.tier = TIERS[index] ?? "big";
    Events.on("SpaceButtonPressed", this.onSpace, this);
    Sounds.playSoundAsync(SFX.BIGWIN_START);

    this.counted = false;
    this.amount.set(0);
    this.timers.push(
      setTimeout(
        () =>
          this.amount.animateTo(0, winAmount, COUNT_TIME, () => {
            this.counted = true;
            Sounds.playSoundAsync(SFX.COUNT_END);
          }),
        COUNT_DELAY * 1000,
      ),
    );

    if (this.spine) {
      const intro = `${this.tier}_win_intro`;
      const loop = `${this.tier}_win_loop`;
      this.fitRig();
      this.spine.state.clearTracks();
      if (hasAnimation(this.spine, intro)) {
        this.spine.state.setAnimation(0, intro, false);
        this.spine.state.addAnimation(0, loop, true, 0);
      } else {
        this.spine.state.setAnimation(0, loop, true);
      }
      this.spine.update(0);
      this.amountLabel.tint = AMOUNT_COLORS[this.tier];
      this.amountLabel.alpha = 0;
      Ticker.shared.add(this.track);
    } else {
      this.title.text = WinAnimTitles[index] ?? "BIG WIN";
      this.title.scale.set(0.2);
      Tweens.to(
        this.title.scale,
        { x: 1, y: 1 },
        { duration: 0.6, ease: Ease.backOut },
      );
      Tweens.killTweensOf(this.rays);
      this.rays.rotation = 0;
      Tweens.to(this.rays, { rotation: Math.PI * 2 }, { duration: 12 });
    }
    this.timers.push(
      setTimeout(() => void this.closePopup(), AUTO_CLOSE * 1000),
    );
  }

  /** Keeps the amount centred on the plate and sized to it (prototype font: min(32% h, 8% w)). */
  private trackAmount() {
    if (!this.spine) return;
    const r = attachmentRect(this.spine, PLATE);
    if (!r) {
      this.amountLabel.alpha = 0;
      return;
    }
    const s = this.spine.scale.x;
    const w = r.w * s;
    const h = r.h * s;
    this.amountLabel.position.set(
      this.spine.x + (r.x + r.w / 2) * s,
      this.spine.y + (r.y + r.h / 2) * s,
    );
    const label = this.amountLabel;
    const font = Math.min(h * 0.32, w * 0.08);
    const rawW = label.width / label.scale.x || 1;
    label.scale.set(Math.min(font / AMOUNT_FONT, (w * 0.9) / rawW));
    label.alpha = 1;
  }

  /** First tap finishes the count; the next one closes. */
  onContinueClick() {
    if (this.closed) return;
    if (!this.counted) {
      this.clearTimers();
      this.showFinalAmount();
      this.timers.push(
        setTimeout(() => void this.closePopup(), AUTO_CLOSE * 1000),
      );
      return;
    }
    void this.closePopup();
  }

  async closePopup() {
    if (this.closed) return;
    this.closed = true;
    this.clearTimers();
    this.showFinalAmount();
    const outro = `${this.tier}_win_outro`;
    if (this.spine && hasAnimation(this.spine, outro)) {
      await Promise.race([playOnce(this.spine, outro), delay(OUTRO_MAX)]);
    }
    PopUps.hide(PopUpType.WinsPopUp);
    Events.emit(QUEUEACTIONEND, QUEUE_PRIORITY.BIGWIN);
  }

  protected onHide(): void {
    super.onHide();
    Events.removeListener("SpaceButtonPressed", this.onSpace, this);
    Sounds.stopSound();
  }

  protected onHidden(): void {
    Ticker.shared.remove(this.track);
    Tweens.killTweensOf(this.rays);
    this.spine?.state.clearTracks();
    this.amount.set(0);
  }

  private showFinalAmount() {
    this.amount.finish();
    this.amount.set(this.winAmount);
    this.counted = true;
  }

  private clearTimers() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }
}
