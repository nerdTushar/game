/**
 * Pure game constants and helpers (no runtime dependencies), re-exported by GameConstants.
 * Kept separate so low-level modules (GameState, Queue, ReelManager) can import them without
 * pulling the whole GameConstants re-export graph into an import cycle.
 */
export { GAMENAME, save, get } from "./Storage";

export const SymbolCodes = {
  S: 0, //SCATTER
  H1: 1,
  H2: 2,
  H3: 3,
  H4: 4,
  L1: 5,
  L2: 6,
  L3: 7,
  L4: 8,
  L5: 9,
  M: 10, //MULTIPLIER
  W: 11, //WILD
};

export const anteBetAmount: number = 2.5;

export const buyFreeSpinAmount: number = 200;

export const clientVersion = "1.0.1";

export const BuyFeatureId = {
  anteBet: "vault_rush",
  GooeyGuns: "briefcase_wild_strike",
  WareHouse: "heist",
  Stakeout: "briefcase_takeover",
  SuperStakeout: "mega_briefcase_takeover",
  SuperWarehouse: "mega_heist",
  none: "",
};

export const BuyFeaturePrice: { [id: string]: number } = {
  vault_rush: 3,
  briefcase_wild_strike: 50,
  heist: 100,
  briefcase_takeover: 100,
  mega_briefcase_takeover: 200,
  mega_heist: 200,
};

/** Buy-feature cards shown in the FeatureBuy popup (art frame from the `buy` sheet). */
export const BuyFeatureCards = [
  {
    id: BuyFeatureId.WareHouse,
    title: "FREE SPINS",
    art: "art-free-spins.png",
    mode: "bonus",
  },
  {
    id: BuyFeatureId.GooeyGuns,
    title: "WILD HEIST",
    art: "art-wild-heist.png",
    mode: "bonus",
  },
  {
    id: BuyFeatureId.Stakeout,
    title: "VAULT RAID",
    art: "art-vault-raid.png",
    mode: "bonus",
  },
  {
    id: BuyFeatureId.SuperWarehouse,
    title: "GRAND HEIST",
    art: "art-grand-heist.png",
    mode: "bonus",
  },
];

export function getRandomIndexOfValue(array: any[], value: any) {
  const indices = array
    .map((element, index) => (element == value ? index : -1))
    .filter((index) => index !== -1);
  if (indices.length === 0) {
    return -1;
  }
  return indices[Math.floor(Math.random() * indices.length)];
}

export enum WinAnims {
  NICE,
  OMG,
  SUPER,
  FANTASTIC,
  MAX,
  NONE = 100,
}

export const WinAnimTitles: Record<number, string> = {
  [WinAnims.NICE]: "BIG WIN",
  [WinAnims.OMG]: "MEGA WIN",
  [WinAnims.SUPER]: "SUPER WIN",
  [WinAnims.FANTASTIC]: "EPIC WIN",
  [WinAnims.MAX]: "MAX WIN",
};

// Map of currency codes to their symbols
export const currencyToSymbol: Record<string, string> = {
  USD: "$",
  CAD: "CA$",
  JPY: "¥",
  EUR: "€",
  RUB: "₽",
  CNY: "CN¥",
  PHP: "₱",
  INR: "₹",
  IDR: "Rp",
  KRW: "₩",
  BRL: "R$",
  MXN: "MX$",
  DKK: "KR",
  PLN: "zł",
  VND: "₫",
  TRY: "₺",
  CLP: "CLP",
  ARS: "ARS",
  PEN: "S/",
  NGN: "₦",
  SAR: "SAR",
  ILS: "ILS",
  AED: "AED",
  TWD: "NT$",
  NOK: "kr",
  KWD: "KD",
  JOD: "JD",
  CRC: "₡",
  TND: "TND",
  SGD: "SG$",
  MYR: "RM",
  OMR: "OMR",
  QAR: "QAR",
  BHD: "BD",
  GBP: "£",
  AUD: "A$",
  CHF: "CHF",
  HKD: "HK$",
  NZD: "NZ$",
  SEK: "kr",
  ZAR: "R",
  KGS: "COM",
  XGC: "GC",
  XSC: "SC",
};

type UrlParams = {
  token?: string;
  currency?: string;
  game_id?: string;
  game_type?: string;
  amount_type?: string;
  account_id?: string;
  session_id?: string;
  reality_check?: string;
  channel?: string;
  full_site_code?: string;
  username?: string;
  category?: string;
  language?: string;
  game_name?: string;
  env?: string;
};

export function parseUrlParams(url: string): UrlParams {
  const params = new URL(url).searchParams;
  return {
    token: params.get("token"),
    currency: params.get("currency"),
    game_id: params.get("game_id"),
    game_type: params.get("game_type"),
    amount_type: params.get("amount_type"),
    account_id: params.get("account_id"),
    session_id: params.get("session_id"),
    reality_check: params.get("reality_check"),
    channel: params.get("channel"),
    full_site_code: params.get("full_site_code"),
    username: params.get("username"),
    category: params.get("category"),
    language: params.get("lang"),
    game_name: params.get("game_name"),
    env: params.get("env"),
  };
}

export const GameFeatures = {
  "md~1": 0,
  "fs~1": 1,
  "l2~1": 2,
  "mf~1": 3,
  "mm~1": 4,
};

export const FeaturesHeadingAndDesc = {
  vault_rush: {
    heading: "ANTE BET",
    desc: "Doubles the chance to trigger Free Spins.",
    info: "Costs 2.5× bet per spin.",
  },
  briefcase_wild_strike: {
    heading: "WILD HEIST",
    desc: "Briefcase wilds strike the reels.",
    info: "50× bet.",
  },
  heist: {
    heading: "FREE SPINS",
    desc: "Instantly trigger the Free Spins heist.",
    info: "100× bet.",
  },
  briefcase_takeover: {
    heading: "VAULT RAID",
    desc: "Stacked wilds take over the reels.",
    info: "100× bet.",
  },
  mega_heist: {
    heading: "GRAND HEIST",
    desc: "Super Free Spins with boosted multipliers.",
    info: "200× bet.",
  },
};

export const MESSAGES = {
  HOLD_SPACE_PORTRAIT: "HOLD SPIN FOR TURBO",
  HOLD_SPACE: "HOLD SPACE FOR TURBO SPIN",
  GOOD_LUCK: "GOOD LUCK!",
  SPIN: "SPIN TO WIN",
};

/** Cocos `hexToColor` equivalent: returns a Pixi colour number. */
export function hexToColor(hex: string): number {
  return parseInt(hex.replace(/^#/, "").slice(0, 6), 16);
}

export function usdFormat(val: number, flag?: boolean) {
  const appendString = flag ? " USD" : "";
  return (
    (val ?? 0).toLocaleString("en-us", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + appendString
  );
}

/** Currency-prefixed amount using GAME.Currency (set from the Stake balance currency). */
export function formatMoney(val: number, currency: string) {
  const symbol = currencyToSymbol[currency] ?? currency ?? "$";
  return `${symbol}${usdFormat(val)}`;
}

export const totalRows = 3;
export const totalCoumns = 5;

export function get2DPosition(
  index: number,
  columns: number = totalCoumns,
): { row: number; column: number } {
  return { row: Math.floor(index / columns), column: index % columns };
}

export function getMatrixTranspose<T>(matrix: T[][]): T[][] {
  if (!matrix.length) return [];
  return matrix[0].map((_, col) => matrix.map((row) => row[col]));
}

/** 25 paylines from the GDD, rows 1 = top (converted to 0-based rows). */
export const Paylines: number[][] = [
  [2, 2, 2, 2, 2],
  [1, 1, 1, 1, 1],
  [3, 3, 3, 3, 3],
  [1, 2, 3, 2, 1],
  [3, 2, 1, 2, 3],
  [1, 1, 2, 3, 3],
  [3, 3, 2, 1, 1],
  [2, 1, 1, 1, 2],
  [2, 3, 3, 3, 2],
  [1, 2, 2, 2, 1],
  [3, 2, 2, 2, 3],
  [2, 1, 2, 3, 2],
  [2, 3, 2, 1, 2],
  [1, 2, 1, 2, 1],
  [3, 2, 3, 2, 3],
  [2, 2, 1, 2, 2],
  [2, 2, 3, 2, 2],
  [1, 1, 2, 1, 1],
  [3, 3, 2, 3, 3],
  [1, 3, 1, 3, 1],
  [3, 1, 3, 1, 3],
  [2, 1, 3, 1, 2],
  [2, 3, 1, 3, 2],
  [1, 3, 3, 3, 1],
  [3, 1, 1, 1, 3],
].map((line) => line.map((row) => row - 1));

/** GDD paytable: multiplier × total bet for 3/4/5 of a kind. */
export const PAYTABLE: {
  name: string;
  frame: string;
  pays: [number, number, number];
}[] = [
  { name: "Leader", frame: "sym_hp1.png", pays: [1, 3, 10] },
  { name: "Techie", frame: "sym_hp2.png", pays: [0.8, 2, 6] },
  { name: "Muscle", frame: "sym_hp3.png", pays: [0.6, 1.6, 5] },
  { name: "Gold Bars", frame: "sym_mp1.png", pays: [0.4, 1, 3] },
  { name: "Blueprint", frame: "sym_mp2.png", pays: [0.3, 0.8, 2.4] },
  { name: "Lock & Picks", frame: "sym_mp3.png", pays: [0.3, 0.8, 2] },
  { name: "Camera", frame: "sym_lp1.png", pays: [0.2, 0.6, 1.6] },
  { name: "Flashlight", frame: "sym_lp2.png", pays: [0.2, 0.5, 1.4] },
  { name: "A", frame: "sym_royal-a.png", pays: [0.1, 0.3, 1] },
  { name: "K", frame: "sym_royal-k.png", pays: [0.1, 0.3, 1] },
  { name: "Q", frame: "sym_royal-q.png", pays: [0.1, 0.25, 0.8] },
  { name: "J", frame: "sym_royal-j.png", pays: [0.1, 0.25, 0.8] },
  { name: "10", frame: "sym_royal-10.png", pays: [0.08, 0.2, 0.6] },
  {
    name: "Security Guard (Scatter)",
    frame: "sym_scatter.png",
    pays: [2, 10, 50],
  },
];

export const MAX_WIN_MULTIPLIER = 5000;

// ---------------------------------------------------------------------------------------------
// Symbols (Franken Groove, as in the v16 prototype)
// ---------------------------------------------------------------------------------------------

/**
 * How one symbol looks and moves. `frame` is the static art (raw-assets/sprites{m}/symbols);
 * `rig` is its Spine rig (src/UI/SpineRig.ts). A rig with an `idle` animation plays it while the
 * symbol sits on the board; a rig without one shows the static art at rest and swaps to the rig for
 * `win` (in a win), `land` (as it lands) and `trigger` (bonus trigger).
 */
export interface SymbolDef {
  key: string;
  name: string;
  frame: string;
  rig?:
    | "HP1"
    | "HP2"
    | "HP3"
    | "LP_01"
    | "LP_02"
    | "LP_03"
    | "LP_04"
    | "LP_05"
    | "Wild"
    | "Scatter"
    | "MonsterWild";
  idle?: string;
  win?: string;
  land?: string;
  trigger?: string;
  /** Rig size inside the cell, relative to the static art. */
  fit?: number;
  /** Static art drawn behind the rig (the Monster Wild frame). */
  underlay?: string;
  scatter?: boolean;
}

export const SYMBOLS: Record<string, SymbolDef> = {
  FRANKIE: {
    key: "FRANKIE",
    name: "Frankie",
    frame: "sym_hp1",
    rig: "HP1",
    idle: "idle",
    win: "win3",
  },
  BRIDE: {
    key: "BRIDE",
    name: "The Bride",
    frame: "sym_hp2",
    rig: "HP2",
    idle: "idle",
    win: "win",
  },
  DOC: {
    key: "DOC",
    name: "The Doc",
    frame: "sym_hp3",
    rig: "HP3",
    idle: "idle",
    win: "win",
  },
  WOLFGANG: { key: "WOLFGANG", name: "Wolfgang", frame: "sym_wolf" },
  AMP: {
    key: "AMP",
    name: "Amp",
    frame: "sym_lp1",
    rig: "LP_01",
    win: "win",
    fit: 0.9,
  },
  DRUM: {
    key: "DRUM",
    name: "Drum",
    frame: "sym_lp2",
    rig: "LP_02",
    win: "win_01",
    fit: 0.92,
  },
  KEYTAR: {
    key: "KEYTAR",
    name: "Keytar",
    frame: "sym_lp3",
    rig: "LP_03",
    win: "win",
    fit: 0.92,
  },
  BUGLE: {
    key: "BUGLE",
    name: "Bugle",
    frame: "sym_lp4",
    rig: "LP_04",
    win: "win",
    fit: 0.9,
  },
  PICK: {
    key: "PICK",
    name: "Pick",
    frame: "sym_lp5",
    rig: "LP_05",
    win: "win",
    fit: 0.88,
  },
  MIC: { key: "MIC", name: "Microphone", frame: "sym_mp1" },
  GUITAR: { key: "GUITAR", name: "Coffin Guitar", frame: "sym_mp2" },
  WILD: {
    key: "WILD",
    name: "Wild Hand",
    frame: "sym_wild",
    rig: "Wild",
    idle: "idle",
    win: "win",
  },
  MONSTER_WILD: {
    key: "MONSTER_WILD",
    name: "Monster Wild",
    frame: "mw_frankie",
    underlay: "mw_frame",
    rig: "MonsterWild",
    idle: "idle",
    win: "win3",
    fit: 0.86,
  },
  SCATTER: {
    key: "SCATTER",
    name: "Scatter",
    frame: "sym_scatter",
    rig: "Scatter",
    land: "win_02",
    trigger: "win_01",
    win: "win_01",
    scatter: true,
  },
  COFFIN: { key: "COFFIN", name: "Coffin", frame: "coffin_body" },
};

/**
 * Server symbol name → SYMBOLS key. Exact names first (the prototype's one-letter keys are
 * case-sensitive: "D" is the Doc, "d" the Drum), then the upper-cased name.
 */
const SYMBOL_ALIASES: Record<string, string> = {
  // prototype keys (core.js)
  B: "BRIDE",
  D: "DOC",
  F: "WOLFGANG",
  a: "AMP",
  d: "DRUM",
  k: "KEYTAR",
  g: "BUGLE",
  p: "PICK",
  H: "WILD",
  W: "MONSTER_WILD",
  M: "SCATTER",
  C: "COFFIN",
  // tier names
  HP1: "FRANKIE",
  HP2: "BRIDE",
  HP3: "DOC",
  HP4: "WOLFGANG",
  MP1: "MIC",
  MP2: "GUITAR",
  LP1: "AMP",
  LP2: "DRUM",
  LP3: "KEYTAR",
  LP4: "BUGLE",
  LP5: "PICK",
  // mock-server names (H1..H4 / L1..L5 / S)
  H1: "FRANKIE",
  H2: "BRIDE",
  H3: "DOC",
  H4: "WOLFGANG",
  L1: "AMP",
  L2: "DRUM",
  L3: "KEYTAR",
  L4: "BUGLE",
  L5: "PICK",
  S: "SCATTER",
  SC: "SCATTER",
  VINYL: "SCATTER",
  MW: "MONSTER_WILD",
  MONSTER: "MONSTER_WILD",
};

const FALLBACK_KEYS = Object.keys(SYMBOLS);

/** The symbol a server cell shows. A cell carrying a multiplier is a Monster Wild (its multiplier grows). */
export function symbolDef(name: string, multiplier = 0): SymbolDef {
  const raw = name ?? "";
  if (
    multiplier > 0 &&
    (raw === "M" || raw === "W" || raw.toUpperCase() === "MW")
  )
    return SYMBOLS.MONSTER_WILD;
  const key =
    SYMBOL_ALIASES[raw] ??
    (SYMBOLS[raw.toUpperCase()] ? raw.toUpperCase() : undefined) ??
    SYMBOL_ALIASES[raw.toUpperCase()];
  if (key) return SYMBOLS[key];
  // Unknown name: a stable stand-in, so a new math name still renders.
  let hash = 0;
  for (let i = 0; i < raw.length; i++)
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  return SYMBOLS[FALLBACK_KEYS[hash % FALLBACK_KEYS.length]];
}

export function symbolFrame(name: string): string {
  return symbolDef(name).frame;
}

/** Symbols that fill the reels while they spin and on the first board. */
const FILLER_KEYS = [
  "FRANKIE",
  "BRIDE",
  "DOC",
  "WOLFGANG",
  "AMP",
  "DRUM",
  "KEYTAR",
  "BUGLE",
  "PICK",
  "WILD",
  "SCATTER",
];

/** Random symbol key (a valid `symbolDef` name). */
export function randomSymbolName(): string {
  return FILLER_KEYS[Math.floor(Math.random() * FILLER_KEYS.length)];
}

/** Random filler frame used while reels blur-spin. */
export function randomSymbolFrame(): string {
  return SYMBOLS[randomSymbolName()].frame;
}
