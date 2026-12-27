import { SPRITES, paletteFor } from "@/lib/sprite";
import type { Mood, Stage } from "@/lib/pet";

export default function PetSvg({
  stage, languageColor, mood, size = 240, bounce = true,
}: {
  stage: Stage; languageColor: string; mood: Mood; size?: number; bounce?: boolean;
}) {
  const palette = paletteFor(languageColor, mood);
  const rows = SPRITES[stage];
  return (
    <svg
      viewBox="0 0 160 160"
      width={size}
      height={size}
      role="img"
      aria-label={`${stage} commit critter, mood ${mood}`}
      className={bounce ? "critter-bounce" : undefined}
      style={{ imageRendering: "pixelated" }}
    >
      {rows.map((row, y) =>
        [...row].map((cell, x) =>
          cell === "." ? null : (
            <rect key={`${x}-${y}`} x={x * 10} y={y * 10} width={10} height={10} fill={palette[cell as keyof typeof palette]} />
          ),
        ),
      )}
      {mood === "sleepy" && (
        <text x="118" y="34" fontFamily="monospace" fontSize="22" fontWeight="bold" fill="#6b6585">z z</text>
      )}
      {mood === "ecstatic" && (
        <text x="8" y="26" fontSize="20">✨</text>
      )}
    </svg>
  );
}
