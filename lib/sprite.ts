import type { Mood, Stage } from "./pet";

/**
 * 16x16 pixel maps. B body, D dark outline, W white, E eye, P cheek,
 * A accent (language colour), S sparkle/star, H horn.
 */
export const SPRITES: Record<Stage, string[]> = {
  egg: [
    "................",
    "......DDDD......",
    "....DDBBBBDD....",
    "...DBBBBBBBBD...",
    "..DBBAABBBBBD...",
    "..DBBBBBBBABD...",
    ".DBBBBBBBBBBBD..",
    ".DBBBBAABBBBBD..",
    ".DBBBBBBBBBBBD..",
    ".DBBABBBBBBBBD..",
    ".DBBBBBBAABBBD..",
    "..DBBBBBBBBBD...",
    "..DDBBBBBBBDD...",
    "....DDDDDDDD....",
    "................",
    "................",
  ],
  hatchling: [
    "................",
    "......DDDD......",
    "....DDBBBBDD....",
    "...DBBBBBBBBD...",
    "...DBEBBBBEBD...",
    "...DBBBBBBBBD...",
    "....DBPBBPBD....",
    ".....DDDDDD.....",
    "..DDDDDDDDDDDD..",
    ".DWWWWWWWWWWWWD.",
    ".DWWWDWWWDWWWWD.",
    ".DWWWWWWWWWWWWD.",
    "..DDDDDDDDDDDD..",
    "....DD....DD....",
    "................",
    "................",
  ],
  critter: [
    ".DD..........DD.",
    ".DAD........DAD.",
    "..DD.DDDDDD.DD..",
    "....DBBBBBBD....",
    "...DBBBBBBBBD...",
    "..DBEBBBBBEBD...",
    "..DBBBBBBBBBD...",
    "..DBPBBBBBBPD...",
    "...DBBDDDBBD....",
    "..DDBBBBBBBDD...",
    ".DBBDAAAAADBBD..",
    ".DBBDAWWWADBBD..",
    "..DDDAAAAADDD...",
    "....DBB..BBD....",
    "...DDD....DDD...",
    "................",
  ],
  beast: [
    "HD............DH",
    "HHD..........DHH",
    ".DDD.DDDDDD.DDD.",
    "....DBBBBBBD....",
    "...DBBBBBBBBD...",
    "..DBEBBBBBEBD...",
    "..DBBBBBBBBBD...",
    "..DBPBDDBBPD....",
    "...DBBWWBBBD....",
    "..DDBBBBBBBDD...",
    ".DBBDAAAAADBBD..",
    ".DBBDAWWWADBBD..",
    ".DBBDAAAAADBBD..",
    "..DDDBB..BBDDD..",
    "...DDD....DDD...",
    "................",
  ],
  legend: [
    "....S..DD..S....",
    ".HD...DAAD...DH.",
    ".HHD.DDDDDD.DHH.",
    "..DDDBBBBBBDDD..",
    "...DBBBBBBBBD...",
    "..DBEBBBBBEBD...",
    "..DBBBBBBBBBD...",
    "..DBPBBBBBBPD...",
    "...DBBDWDBBD....",
    ".SDDBBBBBBBDDS..",
    ".DBBDAAAAADBBD..",
    ".DBBDAWSWADBBD..",
    ".DBBDAAAAADBBD..",
    "..DDDBB..BBDDD..",
    "...DDD....DDD...",
    "................",
  ],
};

export interface Palette {
  B: string; D: string; W: string; E: string; P: string; A: string; S: string; H: string;
}

export function paletteFor(languageColor: string, mood: Mood): Palette {
  return {
    B: mood === "sleepy" ? "#cfd8dc" : "#9be7c4",
    D: "#2d2a45",
    W: "#ffffff",
    E: "#2d2a45",
    P: "#ffb3c7",
    A: languageColor,
    S: "#ffd166",
    H: "#c4a7e7",
  };
}

export function spriteRects(stage: Stage, palette: Palette, pixel = 10): string {
  const rows = SPRITES[stage];
  let out = "";
  rows.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === ".") return;
      const fill = palette[cell as keyof Palette] ?? "#000";
      out += `<rect x="${x * pixel}" y="${y * pixel}" width="${pixel}" height="${pixel}" fill="${fill}"/>`;
    });
  });
  return out;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function petCardSvg(input: {
  username: string;
  displayName: string;
  stage: Stage;
  mood: Mood;
  level: number;
  xp: number;
  streak: number;
  fullness: number;
  favouriteLanguage: string;
  languageColor: string;
  demo: boolean;
}): string {
  const palette = paletteFor(input.languageColor, input.mood);
  const bar = (x: number, y: number, pct: number, color: string) =>
    `<rect x="${x}" y="${y}" width="180" height="14" fill="#e9e4f5" stroke="#2d2a45" stroke-width="3"/>` +
    `<rect x="${x + 3}" y="${y + 3}" width="${Math.max(0, Math.min(174, (pct / 100) * 174))}" height="8" fill="${color}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="220" viewBox="0 0 480 220" role="img" aria-label="Commit Critter for ${esc(input.username)}">
<rect width="480" height="220" fill="#fff7ec"/>
<rect x="6" y="6" width="468" height="208" fill="none" stroke="#2d2a45" stroke-width="4"/>
<rect x="24" y="24" width="172" height="172" fill="#e6f7ee" stroke="#2d2a45" stroke-width="4"/>
<g transform="translate(30,30) scale(1)">${spriteRects(input.stage, palette, 10)}</g>
<text x="216" y="52" font-family="monospace" font-size="21" font-weight="bold" fill="#2d2a45">${esc(input.displayName)}</text>
<text x="216" y="76" font-family="monospace" font-size="14" fill="#6b6585">@${esc(input.username)} · Lv ${input.level} ${input.stage}</text>
<text x="216" y="104" font-family="monospace" font-size="13" fill="#2d2a45">XP ${input.xp} · streak ${input.streak}d · ${esc(input.favouriteLanguage)}</text>
<text x="216" y="128" font-family="monospace" font-size="12" fill="#6b6585">fullness</text>
${bar(216, 136, input.fullness, "#8ee63a")}
<text x="216" y="176" font-family="monospace" font-size="13" fill="#2d2a45">mood: ${input.mood}${input.demo ? " · demo data" : ""}</text>
<text x="216" y="198" font-family="monospace" font-size="11" fill="#6b6585">commit critter — feed it commits</text>
</svg>`;
}
