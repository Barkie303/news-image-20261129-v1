// The World in One Day — Sunday, 29 November 2026.
// A newspaper front page drawn from scratch in pure Node (standard library
// only): a 1024x1024 RGB canvas, a 5x7 bitmap font, and a hand-rolled PNG
// encoder. No network, no clock, no randomness — two runs write identical
// bytes. Every story below was checked against reporting published on
// 29 November 2026; nothing is invented.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;
type RGB = [number, number, number];

const PAPER: RGB = [246, 241, 227];
const INK: RGB = [26, 26, 26];
const GREY: RGB = [110, 104, 90];
const RED: RGB = [163, 22, 33];
const BLUE: RGB = [29, 78, 137];
const GREEN: RGB = [31, 110, 60];
const GOLD: RGB = [146, 104, 16];
const PURPLE: RGB = [96, 58, 130];
const TEAL: RGB = [16, 110, 110];
const PINK: RGB = [150, 52, 96];
const RULE: RGB = [60, 56, 48];
const PANEL: RGB = [238, 232, 214];

// A 5x7 bitmap font: each glyph is 7 rows, each row 5 bits (bit 4 = left).
// All text is rendered in capitals, the newspaper look.
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ".": [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  ",": [0x00, 0x00, 0x00, 0x00, 0x0c, 0x04, 0x08],
  ":": [0x00, 0x0c, 0x00, 0x00, 0x00, 0x0c, 0x00],
  ";": [0x00, 0x0c, 0x00, 0x00, 0x0c, 0x04, 0x08],
  "'": [0x04, 0x04, 0x08, 0x00, 0x00, 0x00, 0x00],
  "-": [0x00, 0x00, 0x00, 0x0e, 0x00, 0x00, 0x00],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "+": [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0x00, 0x00, 0x00, 0x00],
  "*": [0x00, 0x04, 0x15, 0x0e, 0x15, 0x04, 0x00],
  "=": [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
  "[": [0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e],
  "]": [0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e],
  _: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
  "#": [0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a],
  "@": [0x0e, 0x11, 0x17, 0x15, 0x16, 0x10, 0x0e],
  "<": [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  ">": [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  "|": [0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  " ": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
};

// ---- Canvas: a plain RGB buffer and the drawing primitives ----
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0];
  px[i * 3 + 1] = PAPER[1];
  px[i * 3 + 2] = PAPER[2];
}

function set(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}

function hline(x: number, y: number, w: number, c: RGB): void {
  rect(x, y, w, 1, c);
}

function vline(x: number, y: number, h: number, c: RGB): void {
  rect(x, y, 1, h, c);
}

// A small globe: circle outline, three latitude chords, one meridian.
function globe(cx: number, cy: number, r: number, c: RGB): void {
  let x = r;
  let y = 0;
  let e = 1 - r;
  while (x >= y) {
    set(cx + x, cy + y, c);
    set(cx + y, cy + x, c);
    set(cx - y, cy + x, c);
    set(cx - x, cy + y, c);
    set(cx - x, cy - y, c);
    set(cx - y, cy - x, c);
    set(cx + y, cy - x, c);
    set(cx + x, cy - y, c);
    y++;
    if (e < 0) e += 2 * y + 1;
    else {
      x--;
      e += 2 * (y - x) + 1;
    }
  }
  const dy = Math.floor(r * 0.55);
  const dx = Math.floor(Math.sqrt(r * r - dy * dy));
  hline(cx - dx, cy - dy, dx * 2, c);
  hline(cx - r, cy, r * 2, c);
  hline(cx - dx, cy + dy, dx * 2, c);
  vline(cx, cy - r, r * 2, c);
}

// ---- Text ----
function drawChar(ch: string, x: number, y: number, s: number, c: RGB): void {
  const g = FONT[ch] ?? FONT[" "];
  for (let row = 0; row < 7; row++) {
    const bits = g[row];
    for (let col = 0; col < 5; col++) {
      if (bits & (1 << (4 - col))) rect(x + col * s, y + row * s, s, s, c);
    }
  }
}

function textWidth(text: string, s: number): number {
  return text.length * 6 * s - s;
}

function drawText(text: string, x: number, y: number, s: number, c: RGB): number {
  const up = text.toUpperCase();
  for (let i = 0; i < up.length; i++) drawChar(up[i], x + i * 6 * s, y, s, c);
  return textWidth(up, s);
}

function drawTextCentred(text: string, cx: number, y: number, s: number, c: RGB): void {
  drawText(text, cx - Math.floor(textWidth(text.toUpperCase(), s) / 2), y, s, c);
}

// Greedy word wrap to a maximum character count per line.
function wrap(text: string, maxChars: number): string[] {
  const words = text.split(" ").filter((w) => w.length > 0);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// Draw wrapped text inside a box; returns the y just below the last line.
function drawBlock(
  text: string,
  x: number,
  y: number,
  maxChars: number,
  s: number,
  c: RGB,
  maxLines = 99,
): number {
  const lines = wrap(text, maxChars).slice(0, maxLines);
  for (let i = 0; i < lines.length; i++) {
    drawText(lines[i], x, y + i * (7 * s + 2), s, c);
  }
  return y + lines.length * (7 * s + 2);
}

// ---- PNG encoding (hand-rolled: IHDR, IDAT, IEND, CRC32) ----
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- The day's news: 52 stories, each checked against reporting -------
// ---- published on Sunday 29 November 2026 (any time zone). -----------
interface Lead {
  kick: string;
  color: RGB;
  head: string;
  body: string;
  src: string;
}

const LEADS: Lead[] = [
  {
    kick: "AFGHANISTAN",
    color: RED,
    head: "BLAST BESIDE SCHOOL KILLS 10 IN KUNAR",
    body: "An explosion at a mining-explosives depot beside a school in Asadabad wounded 110, most of them children, on Saturday morning.",
    src: "THE HINDU / AP",
  },
  {
    kick: "SPAIN",
    color: BLUE,
    head: "SPAIN VOTES IN SNAP ELECTION TODAY",
    body: "Polls open 09:00-20:00 CET. 38.7 million voters choose 350 Congress seats; 176 needed for a majority.",
    src: "REUTERS",
  },
  {
    kick: "TAIWAN",
    color: GREEN,
    head: "KMT SWEEPS TAIWAN LOCAL ELECTIONS",
    body: "Opposition KMT takes 11 of 22 mayor and county posts to the DPP's 10. Nuclear referendum passes 62% to 38%.",
    src: "REUTERS / TOI",
  },
];

interface Cell {
  cat: string;
  color: RGB;
  head: string;
  body: string;
  src: string;
}

const GRID: Cell[] = [
  { cat: "WORLD", color: RED, head: "TWO MORE TANKERS HIT MINES NEAR HORMUZ", body: "Two tankers exploded after hitting mines near Khasab.", src: "REUTERS" },
  { cat: "WORLD", color: RED, head: "TWO ITALIANS KILLED IN KUWAIT DRONE DEBRIS", body: "Two technicians hit by falling debris from drones.", src: "REUTERS" },
  { cat: "WORLD", color: RED, head: "FUNERALS FOR TWO MSF WATCHMEN IN GAZA", body: "MSF staff killed in Gaza now number 17.", src: "MSF" },
  { cat: "WORLD", color: RED, head: "ZELENSKY: SEA-DRONE SINKING WAS SOLO ACT", body: "Sea drone sank corvette Merkury 22 Nov, solo act.", src: "REUTERS" },
  { cat: "SPORT", color: GREEN, head: "SPAIN INTO DAVIS CUP FINAL", body: "Spain beat Britain 2-0 in Bologna; Alcaraz beat Fery 6-2, 6-1.", src: "THE HINDU" },
  { cat: "TECH", color: PURPLE, head: "HACKERS BREACH USAF CLOUD ONE", body: "Flagship cloud platform breached, Reuters reported Friday.", src: "REUTERS" },
  { cat: "POLITICS", color: BLUE, head: "NETANYAHU OFFERS EISENKOT PM FIRST", body: "Unity-government rotation talks stall over terms.", src: "BBC" },
  { cat: "WORLD", color: RED, head: "100TH MACY'S PARADE STEPS OFF", body: "After first-ever postponement, storm brought 66 mph gusts.", src: "AP" },
  { cat: "WORLD", color: RED, head: "5.0 QUAKE RATTLES CALIFORNIA", body: "Tremors felt across Los Angeles; smoke at Chevron refinery.", src: "THE HINDU" },
  { cat: "SPORT", color: GREEN, head: "CHESS: SINDAROV HOLDS GUKESH AGAIN", body: "Fourth successive draw leaves world title 2-2.", src: "THE HINDU" },
  { cat: "POLITICS", color: BLUE, head: "INDIA: 97 MPS' SEATS REDRAWN", body: "DMK backs delimitation bill; AAP calls it a power grab.", src: "NDTV" },
  { cat: "POLITICS", color: BLUE, head: "NZ ELECTION ENDS IN DEADLOCK", body: "Outsider becomes kingmaker after vote.", src: "NEWSMRITI" },
  { cat: "WORLD", color: RED, head: "SAUDI INTERCEPTS HOUTHI MISSILES", body: "Houthis claim attacks on Riyadh airport, energy sites.", src: "THE HINDU" },
  { cat: "WORLD", color: RED, head: "BRAZILIANS DUPED INTO RUSSIAN ARMY", body: "Lured by high salaries, NYT reports.", src: "NYT" },
  { cat: "POLITICS", color: BLUE, head: "FAR-RIGHT VIGILANTES FUEL FRENCH UNREST", body: "Officials say vigilantes inflamed tensions.", src: "NYT" },
  { cat: "POLITICS", color: BLUE, head: "VENEZUELA'S CAPITULATION TO THE US", body: "Rodriguez siblings and Cabello at centre of deal.", src: "NYT" },
  { cat: "SPORT", color: GREEN, head: "PANT PASSES STOKES FOR SIXES RECORD", body: "Most sixes in World Test Championship history.", src: "THE HINDU" },
  { cat: "TECH", color: PURPLE, head: "AI 'BOMBSHELL' ON ENCRYPTION MATH", body: "Models cracked decades-old maths, Guardian reports.", src: "GUARDIAN" },
  { cat: "TECH", color: PURPLE, head: "DUROV WARNS IPHONE USERS ON OLD IOS", body: "Outdated iPhones targeted in large-scale hacks.", src: "DISCLOSURE" },
  { cat: "SCIENCE", color: TEAL, head: "DART'S ASTEROID HOLE SEEN UP CLOSE", body: "Hera spacecraft images stadium-sized crater.", src: "DISCLOSURE" },
  { cat: "WORLD", color: RED, head: "IOWA BLAST: NO LEAD IN WATER", body: "Environmental tests continue after explosion.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "LAHORE TOPS WORLD POLLUTION RANKING", body: "AQI crosses 500; eight Pakistan cities worst.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "4.0 QUAKE HITS PAKISTAN BORDER", body: "Tremor near Afghanistan border.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "7 KILLED IN PAKISTAN FOREST FEUD", body: "Gunfight over forest ownership.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "MYANMAR STRIKES KILL 35 CIVILIANS", body: "Airstrikes hit from school to wedding house.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "SYDNEY DEPOSITS: A$24M GOES MISSING", body: "Nearly 300 buyers face settlements; solicitor suspended.", src: "TOI" },
  { cat: "POLITICS", color: BLUE, head: "DPP LOSES TAIPEI MAYORAL RACE", body: "KMT retains capital and New Taipei.", src: "TOI" },
  { cat: "TECH", color: PURPLE, head: "AI FACE MATCH PUTS GRANDMOTHER IN JAIL", body: "Tennessee woman sues police for $10m.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "IRAN COMMANDOS RETAKE TWO TANKERS", body: "Tankers recaptured, reports say.", src: "TOI" },
  { cat: "WORLD", color: RED, head: "BAHRAIN US BASE STILL NOT RESTORED", body: "Months after Iran strikes, base below strength.", src: "TOI" },
  { cat: "POLITICS", color: BLUE, head: "HOUSE REVOLT FORCES EPSTEIN FILES VOTE", body: "Massie forces vote on files.", src: "TOI" },
  { cat: "MARKETS", color: GOLD, head: "BLACK FRIDAY: $9.7BN ONLINE BY 23:30 GMT", body: "Up 12.8%; Adobe sees $13-13.4bn total.", src: "REUTERS" },
  { cat: "MARKETS", color: GOLD, head: "AMAZON JUMPS 3.96% TO $254.12", body: "Black Friday session rebound.", src: "FXLEADERS" },
  { cat: "MARKETS", color: GOLD, head: "DOW 50,775; S&P 7,297; NASDAQ 24,130", body: "Best week in over a year.", src: "MSSYNERGY" },
  { cat: "MARKETS", color: GOLD, head: "CHINA STOCKS SOAR ON STABILISATION", body: "Shanghai +3.73%; STAR 50 +15%.", src: "ADEN SPACE" },
  { cat: "MARKETS", color: GOLD, head: "BITCOIN $59,858; ETH $1,661", body: "Crypto ends Friday lower in UTC trade.", src: "MSSYNERGY" },
  { cat: "MARKETS", color: GOLD, head: "OIL $83.08; GOLD $3,668.50", body: "Brent nears $97 after Jizan refinery hit.", src: "MSSYNERGY" },
  { cat: "MARKETS", color: GOLD, head: "FED WEIGHS BACK-TO-BACK HIKES", body: "Decision due 8-9 Dec; 10-year at 4.94%.", src: "MSSYNERGY" },
  { cat: "MARKETS", color: GOLD, head: "S&P PUTS NVIDIA ON DOWNGRADE WATCH", body: "Huang return exposed governance gaps.", src: "ADEN SPACE" },
  { cat: "SPORT", color: GREEN, head: "BRENTFORD THRASH MAN UTD 4-0", body: "Pochettino's horror home debut; Wilson nets twice.", src: "BBC" },
  { cat: "SPORT", color: GREEN, head: "IPSWICH 2-2 VILLA; LEEDS 3-0 COVENTRY", body: "Forest edge Chelsea 3-2.", src: "LODISCORE" },
  { cat: "MARKETS", color: GOLD, head: "OPEC+ MEETS TODAY", body: "Producers gather on Sunday 29 November.", src: "ADEN SPACE" },
  { cat: "WORLD", color: RED, head: "FREED FROM SYRIAN PRISON, STILL TRAPPED", body: "Released but terror remains, NYT reports.", src: "NYT" },
  { cat: "WORLD", color: RED, head: "UKRAINE DEEP STRIKES GROW IN SCALE", body: "Strikes reach across Russia and beyond.", src: "NYT" },
  { cat: "SCIENCE", color: TEAL, head: "NOAH'S ARK WOOD DATED 4,300 YEARS", body: "Timber at famed site dated, questions remain.", src: "DISCLOSURE" },
  { cat: "SCIENCE", color: TEAL, head: "RED GIANT DEVOURS COMPANION STAR", body: "Astronomers watch cosmic indigestion.", src: "DISCLOSURE" },
  { cat: "CULTURE", color: PINK, head: "WORDLE #1989: SUNDAY'S PUZZLE", body: "Today's answer and hints in the papers.", src: "CNET" },
  { cat: "TECH", color: PURPLE, head: "GALAXY S26 ULTRA: RS 69,000 OFF", body: "Black Friday discount details.", src: "INDIA TODAY" },
  { cat: "POLITICS", color: BLUE, head: "SARAJEVO PROBES INCITEMENT CASE", body: "Prosecutor investigates Miran Zupanic.", src: "DISCLOSURE" },
];

const TIMELINE: string[] = [
  "01:01 IST - KUNAR BLAST TOLL REPORTED: 10 DEAD",
  "01:13 IST - 5.0 QUAKE OFF CALIFORNIA",
  "02:26 IST - SAUDI INTERCEPTS HOUTHI MISSILES",
  "02:36 IST - NETANYAHU OFFERS EISENKOT PM FIRST",
  "09:00 CET - SPAIN POLLS OPEN",
  "20:00 CET - SPAIN POLLS CLOSE",
  "08:30 ET SAT - 100TH MACY'S PARADE STEPS OFF",
];

const SOURCES_LINE =
  "SOURCES: REUTERS | AP | BBC | THE HINDU | THE NEW YORK TIMES | THE GUARDIAN | INDIA TODAY | NDTV | MINT | TIMES OF INDIA | FXLEADERS | LODISCORE | SPORTRADAR | DISCLOSURE NEWS";
const FOOTER_LINE =
  "COMPILED FROM REPORTS PUBLISHED SUNDAY 29 NOVEMBER 2026 | ALL TIMES LOCAL | 52 STORIES";

// ---- Layout ----
const M = 18; // outer margin
const CW = W - 2 * M; // content width = 988

// Outer frame.
rect(0, 0, W, 3, RULE);
rect(0, H - 3, W, 3, RULE);
rect(0, 0, 3, H, RULE);
rect(W - 3, 0, 3, H, RULE);

function drawMasthead(): void {
  globe(56, 62, 24, INK);
  globe(W - 56, 62, 24, INK);
  drawTextCentred("THE WORLD IN ONE DAY", 512, 32, 6, INK);
  drawTextCentred("SUNDAY, 29 NOVEMBER 2026", 512, 88, 2, RED);
  drawTextCentred("52 STORIES FROM AROUND THE GLOBE - ALL SOURCED", 512, 110, 1, GREY);
  rect(M, 128, CW, 3, RULE);
  hline(M, 134, CW, INK);
}

function drawLeads(): void {
  const colW = 321;
  const gap = 12;
  const y0 = 146;
  for (let i = 0; i < LEADS.length; i++) {
    const lead = LEADS[i];
    const x = M + i * (colW + gap);
    rect(x, y0, 44, 3, lead.color);
    drawText(lead.kick, x, y0 + 8, 1, lead.color);
    const afterHead = drawBlock(lead.head, x, y0 + 22, 26, 2, INK, 3);
    const afterBody = drawBlock(lead.body, x, afterHead + 6, 53, 1, INK, 4);
    drawText(lead.src, x, afterBody + 6, 1, GREY);
    if (i < LEADS.length - 1) vline(x + colW + 6, y0, 150, GREY);
  }
  hline(M, 308, CW, RULE);
}

function drawTimeline(): void {
  const y0 = 318;
  drawText("THE DAY IN BRIEF", M, y0, 1, RED);
  // Two items per row; each item is short enough to fit.
  for (let r = 0; r < 4; r++) {
    const a = TIMELINE[r * 2];
    const b = TIMELINE[r * 2 + 1];
    const line = b ? a + "   |   " + b : a;
    drawText(line, M, y0 + 12 + r * 10, 1, INK);
  }
  hline(M, 370, CW, RULE);
}

function drawGrid(): void {
  const cellW = 137;
  const cellH = 80;
  const gap = 4;
  const y0 = 380;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = GRID[r * 7 + c];
      const x = M + c * (cellW + gap);
      const y = y0 + r * (cellH + gap);
      rect(x, y, cellW, cellH, PANEL);
      hline(x, y, cellW, GREY);
      hline(x, y + cellH - 1, cellW, GREY);
      vline(x, y, cellH, GREY);
      vline(x + cellW - 1, y, cellH, GREY);
      drawText(cell.cat, x + 5, y + 5, 1, cell.color);
      const afterHead = drawBlock(cell.head, x + 5, y + 16, 21, 1, INK, 3);
      drawBlock(cell.body, x + 5, afterHead + 2, 21, 1, GREY, 3);
      drawText(cell.src, x + 5, y + cellH - 12, 1, GREY);
    }
  }
}

function drawFooter(): void {
  const y0 = 976;
  hline(M, y0 - 6, CW, RULE);
  const afterSources = drawBlock(SOURCES_LINE, M, y0, 164, 1, GREY, 2);
  drawText(FOOTER_LINE, M, afterSources + 4, 1, INK);
}

drawMasthead();
drawLeads();
drawTimeline();
drawGrid();
drawFooter();

// ---- Entry point ----
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(outDir, { recursive: true });
const png = encodePng();
fs.writeFileSync(path.join(outDir, "entry.png"), png);
