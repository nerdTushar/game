import { Container, Sprite, Text, TextStyleOptions } from "pixi.js";
import {
  Button,
  ButtonFrames,
  COLORS,
  makeText,
  makeTitle,
  ValueAnimator,
} from "./Widgets";
import { money } from "./Format";
import { tex } from "./Textures";
import { anteBetAmount, save, MESSAGES } from "../Data/GameConfig";
import { Instance as GAME } from "../Data/GameState";
import { Instance as Events } from "../SlotFSM/StateMachine/EventEmitter";
import { GameEvents } from "../SlotFSM/StateMachine/GameEvents";
import { Instance as QUEUE } from "../utils/Queue";
import { Instance as Sounds, SFX } from "../utils/SoundManager";
import { Instance as PopUps, PopUpType } from "../utils/PopUps/PopUpManager";
import { GameView } from "../Data/GameConstants";

let instance: BottomUI = null;

/** KevroUI (bottomUI atlas) frames, same skin as chipmunk-heist. */
const FRAMES: Record<string, ButtonFrames> = {
  spin: { idle: "spin/idle", disabled: "spin/disable", active: "spin/active" },
  stop: { idle: "stop/idle", disabled: "stop/disable" },
  minus: { idle: "minus/idle", disabled: "minus/disable" },
  plus: { idle: "plus/idle", disabled: "plus/disable" },
  turbo: {
    idle: "turbo/idle",
    disabled: "turbo/disable",
    active: "turboOn/idle",
  },
  auto: {
    idle: "autoplay/idle",
    disabled: "autoplay/disable",
    active: "autoplayOn/idle",
  },
  menu: { idle: "menu/idle", disabled: "menu/disable" },
  close: { idle: "close/idle", disabled: "close/disable" },
  info: { idle: "info/idle", disabled: "info/disable" },
  settings: { idle: "setting/idle", disabled: "setting/disable" },
};

/** Readout text styling from chipmunk-heist (caption over amount, dark outline). */
const READOUT_RED = 0xea2e52;
const captionStyle = (fill: number): TextStyleOptions => ({
  fontSize: 42,
  fill,
  stroke: { color: 0x080808, width: 5 },
});
const amountStyle = (fill: number): TextStyleOptions => ({
  fontSize: 60,
  fill,
  stroke: { color: 0x080808, width: 7 },
});

/** Centre-point layout boxes (design 1920x1080 / 1080x1920), from chipmunk-heist's Kevro bet panel. */
const LAYOUT = {
  landscape: {
    bar: { x: 960, y: 1006, w: 1355, h: 148 },
    balance: { x: 525, y: 1006, w: 250 },
    win: { x: 960, y: 1006, w: 501 },
    minus: { x: 1286, y: 1006, w: 87, h: 54 },
    bet: { x: 1432, y: 1006, w: 200 },
    plus: { x: 1581, y: 1006, w: 87, h: 53 },
    spin: { x: 1797, y: 911, w: 242, h: 209 },
    autoCount: { x: 1797, y: 977 },
    turbo: { x: 1725, y: 1046, w: 113, h: 60 },
    auto: { x: 1841, y: 1046, w: 112, h: 60 },
    menu: { x: 353, y: 1006, w: 87, h: 80 },
    menuItem: { w: 89, h: 81, info: -115, settings: -207 },
    message: { x: 960, y: 900 },
    freeSpins: { x: 1797, y: 720 },
  },
  portrait: {
    bar: { x: 540, y: 1825, w: 1020, h: 150 },
    balance: { x: 188, y: 1825, w: 296 },
    win: { x: 528, y: 1825, w: 370 },
    minus: { x: 758, y: 1825, w: 87, h: 54 },
    bet: { x: 880, y: 1825, w: 150 },
    plus: { x: 1000, y: 1825, w: 87, h: 53 },
    spin: { x: 935, y: 1641, w: 242, h: 209 },
    autoCount: { x: 935, y: 1707 },
    turbo: { x: 733, y: 1643, w: 135, h: 69 },
    auto: { x: 733, y: 1712, w: 135, h: 69 },
    menu: { x: 335, y: 1696, w: 109, h: 100 },
    menuItem: { w: 111, h: 101, info: -115, settings: -226 },
    message: { x: 540, y: 1520 },
    freeSpins: { x: 540, y: 1400 },
  },
};

/**
 * Port of Royal Tower's BottomUI: balance / bet / win labels, spin-stop, auto, turbo, bet change,
 * menu (info + settings), free-spin counter and the space-bar controls.
 */
export default class BottomUI extends Container {
  private bar = new Sprite(tex("bg/bet-panel"));
  /** Max widths for shrink-to-fit amount labels (set per orientation). */
  private maxWidths = new Map<Text, number>();
  private balanceTitle: Text;
  private balanceLabel: Text;
  private betTitle: Text;
  private betLabel: Text;
  private winTitle: Text;
  private winLabel: Text;
  private winAnimator: ValueAnimator;
  private balanceAnimator: ValueAnimator;
  private messageLabel: Text;

  private spinButton: Button;
  private stopButton: Button;
  private autoButton: Button;
  private autoCountLabel: Text;
  private turboButton: Button;
  private betDecreaseButton: Button;
  private betIncreaseButton: Button;
  private menuButton: Button;
  private menuCloseButton: Button;
  private menuPanel = new Container();
  private infoButton: Button;
  private settingsButton: Button;
  private freeSpinUI = new Container();
  private freeSpinCount: Text;

  spinActive = true;
  stopActive = false;
  private initialised = false;

  constructor() {
    super();
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- module-level singleton
    instance = this;
    this.build();
  }

  private build() {
    this.bar.anchor.set(0.5);
    this.balanceTitle = makeText("BALANCE", captionStyle(READOUT_RED));
    this.balanceLabel = makeText(money(0), amountStyle(COLORS.white));
    this.betTitle = makeText("BET", captionStyle(READOUT_RED));
    this.betLabel = makeText(money(0), amountStyle(COLORS.white));
    this.winTitle = makeText("WIN", captionStyle(COLORS.white));
    this.winLabel = makeText(money(0), amountStyle(READOUT_RED));
    for (const label of [
      this.balanceTitle,
      this.balanceLabel,
      this.betTitle,
      this.betLabel,
      this.winTitle,
      this.winLabel,
    ])
      label.onRender = () => this.fitWidth(label);
    this.messageLabel = makeText(MESSAGES.HOLD_SPACE, {
      fontSize: 24,
      fill: COLORS.white,
      stroke: { color: 0x080808, width: 4 },
    });
    this.winAnimator = new ValueAnimator(this.winLabel, (v) => money(v));
    this.balanceAnimator = new ValueAnimator(this.balanceLabel, (v) =>
      money(v),
    );

    this.spinButton = new Button("", { frames: FRAMES.spin });
    this.stopButton = new Button("", { frames: FRAMES.stop });
    this.stopButton.visible = false;
    this.spinButton.onClick(() => this.onClickSpin());
    this.stopButton.onClick(() => this.onClickStop());

    this.autoButton = new Button("", { frames: FRAMES.auto });
    this.autoButton.onClick(() => this.onClickAutoPlayBtn());
    this.autoCountLabel = makeText("", {
      fontSize: 30,
      fill: COLORS.white,
      stroke: { color: 0x080808, width: 4 },
    });
    this.autoCountLabel.eventMode = "none";

    this.turboButton = new Button("", { frames: FRAMES.turbo });
    this.turboButton.onClick(() => this.onTurboBtn());

    this.betDecreaseButton = new Button("", { frames: FRAMES.minus });
    this.betIncreaseButton = new Button("", { frames: FRAMES.plus });
    this.betDecreaseButton.onClick(() => this.onBetDecrease());
    this.betIncreaseButton.onClick(() => this.onBetIncrease());

    this.menuButton = new Button("", { frames: FRAMES.menu });
    this.menuCloseButton = new Button("", { frames: FRAMES.close });
    this.menuCloseButton.visible = false;
    this.menuButton.onClick(() => this.onClickMenu());
    this.menuCloseButton.onClick(() => this.onCloseMenu());
    this.infoButton = new Button("", { frames: FRAMES.info });
    this.settingsButton = new Button("", { frames: FRAMES.settings });
    this.infoButton.onClick(() => {
      this.onCloseMenu();
      this.onOpenPayTable();
    });
    this.settingsButton.onClick(() => {
      this.onCloseMenu();
      this.openSettingsPopup();
    });
    this.menuPanel.addChild(this.infoButton, this.settingsButton);
    this.menuPanel.visible = false;

    const fsFrame = new Sprite(tex("spins_frame.png"));
    fsFrame.anchor.set(0.5);
    const fsTitle = makeText("FREE SPINS", { fontSize: 24, fill: COLORS.gold });
    fsTitle.y = -26;
    this.freeSpinCount = makeTitle("0", 52, COLORS.white);
    this.freeSpinCount.y = 14;
    this.freeSpinUI.addChild(fsFrame, fsTitle, this.freeSpinCount);
    this.freeSpinUI.visible = false;

    this.addChild(
      this.bar,
      this.balanceTitle,
      this.balanceLabel,
      this.betTitle,
      this.betLabel,
      this.winTitle,
      this.winLabel,
      this.messageLabel,
      this.betDecreaseButton,
      this.betIncreaseButton,
      this.turboButton,
      this.autoButton,
      this.spinButton,
      this.stopButton,
      this.autoCountLabel,
      this.menuPanel,
      this.menuButton,
      this.menuCloseButton,
      this.freeSpinUI,
    );
  }

  /** Positions everything for the given design size; the container sits at (0, 0) of the screen. */
  layout(isPortrait: boolean, width: number, height: number) {
    const L = isPortrait ? LAYOUT.portrait : LAYOUT.landscape;
    // Layout tables are authored for 1920x1080 / 1080x1920: centre horizontally, pin to the bottom.
    const dx = (width - (isPortrait ? 1080 : 1920)) / 2;
    const dy = height - (isPortrait ? 1920 : 1080);
    const at = (node: Container, box: { x: number; y: number }) =>
      node.position.set(box.x + dx, box.y + dy);
    const readout = (
      title: Text,
      label: Text,
      box: { x: number; y: number; w: number },
    ) => {
      title.position.set(box.x + dx, box.y + dy - 36);
      label.position.set(box.x + dx, box.y + dy + 27);
      this.maxWidths.set(title, box.w);
      this.maxWidths.set(label, box.w);
    };

    at(this.bar, L.bar);
    this.bar.width = L.bar.w;
    this.bar.height = L.bar.h;

    readout(this.balanceTitle, this.balanceLabel, L.balance);
    readout(this.winTitle, this.winLabel, L.win);
    readout(this.betTitle, this.betLabel, L.bet);

    const place = (
      button: Button,
      box: { x: number; y: number; w: number; h: number },
    ) => {
      at(button, box);
      button.fitToBox(box.w, box.h);
    };
    place(this.betDecreaseButton, L.minus);
    place(this.betIncreaseButton, L.plus);
    place(this.spinButton, L.spin);
    place(this.stopButton, L.spin);
    place(this.turboButton, L.turbo);
    place(this.autoButton, L.auto);
    place(this.menuButton, L.menu);
    place(this.menuCloseButton, L.menu);
    at(this.menuPanel, L.menu);
    this.infoButton.y = L.menuItem.info;
    this.settingsButton.y = L.menuItem.settings;
    this.infoButton.fitToBox(L.menuItem.w, L.menuItem.h);
    this.settingsButton.fitToBox(L.menuItem.w, L.menuItem.h);
    at(this.autoCountLabel, L.autoCount);
    at(this.messageLabel, L.message);
    at(this.freeSpinUI, L.freeSpins);
  }

  /** Shrinks a label to its box width (runs each frame; cheap when the text is unchanged). */
  private fitWidth(label: Text) {
    const max = this.maxWidths.get(label);
    if (!max) return;
    const natural = label.width / (label.scale.x || 1);
    label.scale.set(natural > max ? max / natural : 1);
  }

  // ---------------------------------------------------------------------------------------------

  Init() {
    if (!this.initialised) {
      GAME.addObserver(this.onPropertyChanged.bind(this));
      if (!GAME.Jurisdiction?.disabledSpacebar) {
        window.addEventListener("keydown", this.onKeyDownEvent);
        window.addEventListener("keyup", this.onKeyUpEvent);
      }
      Events.on(GameEvents.AutopopupActive, () => {}, this);
      this.initialised = true;
    }
    this.setTotalWin(GAME.Current?.TotalWin ?? 0);
    this.setBalance(GAME.Player.Balance);
    this.initializeBetButtons();
    this.setBet();
    this.toggleTurboUI();
    this.disableBalanceOnReplay();
    this.juridisdictionCheck();
    this.disableMenuButtonsOnReplay();
  }

  setTotalWin(amount: number) {
    const animate = !(GAME.turboToggle || GAME.autoToggle);
    const from = this.currentWin;
    this.currentWin = amount ?? 0;
    if (animate && this.currentWin > from)
      this.winAnimator.animateTo(from, this.currentWin, 0.8);
    else this.winAnimator.set(this.currentWin);
  }
  private currentWin = 0;
  private currentBalance = 0;

  setBet() {
    const bet = GAME.BonusBoostFeatureBought
      ? GAME.bet * anteBetAmount
      : GAME.bet;
    this.betLabel.text = money(bet);
    this.betLabel.style.fill = GAME.BonusBoostFeatureBought
      ? 0xffe066
      : COLORS.white;
  }

  setBalance(amount: number) {
    const from = this.currentBalance;
    this.currentBalance = amount ?? 0;
    if (!GAME.turboToggle && from !== this.currentBalance && from !== 0)
      this.balanceAnimator.animateTo(from, this.currentBalance, 0.5);
    else this.balanceAnimator.set(this.currentBalance);
  }

  protected onPropertyChanged(change: { property: string; value: any }) {
    switch (change.property) {
      case "autoToggle":
        this.toggleAutoUI(GAME.autoToggle);
        break;
      case "turboToggle":
        this.toggleTurboUI();
        break;
      case "BonusBoostFeatureBought":
      case "bet":
        this.setBet();
        break;
    }
  }

  toggleAutoUI(flag: boolean) {
    if (GAME.isReplay) return;
    this.autoButton.setActive(flag);
    this.autoCountLabel.visible = flag;
    if (!GAME.autoToggle) this.autoCountLabel.text = "";
  }

  enableReplayButton(_enable: boolean) {
    // Royal Tower forces the replay button off; kept for API parity.
  }

  toggleTurboUI() {
    this.turboButton.setActive(GAME.turboToggle);
  }

  changeBet(increase: boolean) {
    const levels = GAME.GameInfo.LineBet;
    if (!increase && GAME.currentCredit <= 0) return this.onBetChange();
    if (increase && GAME.currentCredit >= levels.length - 1)
      return this.onBetChange();
    if (increase && levels[GAME.currentCredit + 1] > GAME.Player.Balance)
      return;
    GAME.currentCredit += increase ? 1 : -1;
    GAME.bet = +levels[GAME.currentCredit].toFixed(3);
    Sounds.playSoundAsync(increase ? SFX.BET_UP : SFX.BET_DOWN);
    this.onBetChange();
  }

  maxBet() {
    GAME.currentCredit = GAME.GameInfo.LineBet.length - 1;
    GAME.bet = +GAME.GameInfo.LineBet[GAME.currentCredit].toFixed(3);
    this.onBetChange();
  }

  onBetIncrease() {
    if (GAME.isUILocked) return;
    GAME.isUILocked = true;
    PopUps.show(PopUpType.BetChoicePopUp);
  }

  onBetDecrease() {
    if (GAME.isUILocked) return;
    GAME.isUILocked = true;
    PopUps.show(PopUpType.BetChoicePopUp);
  }

  onClickAutoPlayBtn() {
    Sounds.playSoundAsync(SFX.AUTO_TOGGLE);
    if (!GAME.autoToggle) {
      if (GAME.isUILocked) return;
      GAME.isUILocked = true;
      PopUps.show(PopUpType.AutoSpinPopUp);
      return;
    }
    GAME.autoToggle = false;
    GAME.autoSpinCount = 0;
    GAME.infinitySpinsEnabled = false;
  }

  initializeBetButtons() {
    if (GAME.BonusBoostFeatureBought) return;
    const index = GAME.GameInfo.LineBet.indexOf(GAME.bet);
    GAME.currentCredit = index === -1 ? 0 : index;
    this.onBetChange();
  }

  openSettingsPopup() {
    if (GAME.isUILocked) return;
    GAME.isUILocked = true;
    PopUps.show(PopUpType.Settings);
  }

  onOpenPayTable() {
    if (GAME.isUILocked) return;
    GAME.isUILocked = true;
    PopUps.show(PopUpType.PaytablePopup);
  }

  // ---------------------------------------------------------------------------------------------
  // Keyboard (Cocos KEY_DOWN / KEY_PRESSING / KEY_UP)
  // ---------------------------------------------------------------------------------------------

  private onKeyDownEvent = (e: KeyboardEvent) => {
    if (e.code !== "Space") return;
    e.preventDefault();
    if (e.repeat) this.onKeyPressing();
    else this.onKeyDown();
  };

  private onKeyUpEvent = (e: KeyboardEvent) => {
    if (e.code !== "Space") return;
    e.preventDefault();
    this.onKeyUp();
  };

  private insufficientForSpace() {
    return (
      !GAME.freeSpinsEnabled &&
      GAME.Player.Balance < GAME.bet &&
      !GAME.featureBought &&
      this.spinActive
    );
  }

  onKeyDown() {
    if (!this.isWorldVisible()) return;
    if (GAME.isPersistentPopupsOpen) return;
    if (this.insufficientForSpace()) {
      PopUps.show(PopUpType.InsufficientBalance);
      return;
    }
    if (this.spinActive) {
      if (PopUps.currentOverLayedPopUps.length > 0) return;
      GameView.onSpinBtn();
    } else if (this.stopActive) {
      this.onStopBtnSpace();
      Events.emit("SpaceButtonPressed");
    }
  }

  onStopBtnSpace() {
    Sounds.playSoundAsync(SFX.COMMON_BUTTON);
    Events.emit(GameEvents.ON_SPIN_STOP, true);
    QUEUE.SkipTask();
  }

  onKeyPressing() {
    if (!this.isWorldVisible()) return;
    if (this.insufficientForSpace()) {
      PopUps.show(PopUpType.InsufficientBalance);
      return;
    }
    GAME.isSpaceHold = true;
    if (!GAME.turboToggle) {
      GAME.turboToggle = true;
      GAME.turboByHold = true;
      save("turbo", GAME.turboToggle);
    }
  }

  onBetChange() {
    const levels = GAME.GameInfo.LineBet;
    this.betDecreaseButton.interactable = GAME.currentCredit > 0;
    this.betIncreaseButton.interactable =
      GAME.currentCredit < levels.length - 1;
  }

  onKeyUp() {
    GAME.isSpaceHold = false;
    if (GAME.turboByHold) {
      GAME.turboToggle = false;
      save("turbo", GAME.turboToggle);
      GAME.turboByHold = false;
    }
  }

  onClickSpin() {
    Sounds.playSoundAsync(SFX.SPIN_BUTTON);
    GameView.onSpinBtn();
  }

  onClickStop() {
    Sounds.playSoundAsync(SFX.COMMON_BUTTON);
    GameView.onStopBtn();
  }

  toggleSpinUI(flag: boolean) {
    if (GAME.autoToggle) flag = false;
    this.spinActive = flag;
    this.stopActive = !flag;
    this.spinButton.visible = flag;
    this.stopButton.visible = !flag;
    this.stopButton.interactable = !flag;
  }

  updateAutoSpinCount() {
    this.autoCountLabel.text = GAME.infinitySpinsEnabled
      ? "∞"
      : `${Math.max(GAME.autoSpinCount, 0)}`;
  }

  checkForAutoSpins() {
    if (GAME.autoSpinCount <= 0 && !GAME.infinitySpinsEnabled)
      GAME.autoToggle = false;
    else this.updateAutoSpinCount();
  }

  resetLabels() {
    this.currentWin = 0;
    this.winAnimator.set(0);
  }

  updateFreeSpinsCount(freespin: number) {
    this.freeSpinCount.text = `${Math.max(freespin, 0)}`;
  }

  onTurboBtn() {
    Sounds.playSoundAsync(SFX.COMMON_BUTTON);
    GAME.turboToggle = !GAME.turboToggle;
    save("turbo", GAME.turboToggle);
    if (GAME.turboToggle && GAME.quickToggle) {
      GAME.quickToggle = false;
      save("quick", GAME.quickToggle);
    }
  }

  toggleCreditBtnUI(flag: boolean) {
    if (GAME.autoToggle || GAME.isReplay) flag = false;
    this.betIncreaseButton.interactable = flag;
    this.betDecreaseButton.interactable = flag;
    if (flag) this.initializeBetButtons();
  }

  onClickMenu() {
    Sounds.playSoundAsync(SFX.COMMON_BUTTON);
    this.menuPanel.visible = true;
    this.menuButton.visible = false;
    this.menuCloseButton.visible = true;
  }

  onCloseMenu() {
    this.menuPanel.visible = false;
    this.menuButton.visible = true;
    this.menuCloseButton.visible = false;
  }

  toggleMenuButtons(flag: boolean) {
    if (GAME.isReplay || GAME.autoToggle || GAME.freeSpinsEnabled) flag = false;
    this.menuButton.interactable = flag;
    this.infoButton.interactable = flag;
    this.settingsButton.interactable = flag;
    if (!flag) this.onCloseMenu();
  }

  autoUiFunctionality(flag: boolean) {
    if (GAME.isReplay) flag = false;
    if (GAME.freeSpinsEnabled) {
      this.toggleAutoUI(false);
      this.autoButton.interactable = false;
      return;
    }
    if (GAME.autoToggle) flag = true;
    this.toggleAutoUI(GAME.autoToggle);
    this.autoButton.interactable = flag;
  }

  toggleBaseAndFreeSpinUI(flag: boolean) {
    this.freeSpinUI.visible = flag;
  }

  openBetChoicePopUp() {
    if (GAME.isUILocked) return;
    GAME.isUILocked = true;
    PopUps.show(PopUpType.BetChoicePopUp);
  }

  disableBalanceOnReplay() {
    if (!GAME.isReplay) return;
    this.balanceTitle.visible = false;
    this.balanceLabel.visible = false;
  }

  juridisdictionCheck() {
    this.autoButton.visible = !GAME.Jurisdiction?.disabledAutoplay;
    this.turboButton.visible = !GAME.Jurisdiction?.disabledTurbo;
  }

  disableMenuButtonsOnReplay() {
    if (GAME.isReplay) this.toggleMenuButtons(false);
  }

  forceVolumeToZero() {
    Sounds.SetSFXVolume(0);
    Sounds.SetMusicVolume(0);
  }

  forceVolumeToFull() {
    Sounds.SetSFXVolume(1);
    Sounds.SetMusicVolume(1);
  }

  private isWorldVisible(): boolean {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let node: Container = this;
    while (node) {
      if (!node.visible) return false;
      node = node.parent;
    }
    return true;
  }

  setMessage(text: string) {
    this.messageLabel.text = text;
  }
}

export { instance };
