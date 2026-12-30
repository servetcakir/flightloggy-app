import { useId } from "react";
import type { AircraftDrawing as Drawing, Tone } from "@/lib/aircraft-drawing";

const OUTLINE = "#0b1424";

const flat: Partial<Record<Tone, string>> = {
  fin: "#8babc0",
  wing: "#c9e4f3",
  shade: "#86a7bb",
  dark: OUTLINE,
};

// Light from above: top, middle and bottom of each rounded part.
const rounded: Partial<Record<Tone, [string, string, string]>> = {
  body: ["#c4dfee", "#abcbdd", "#7f9fb4"],
  fairing: ["#a0c0d2", "#8aaabd", "#7393a8"],
  engine: ["#e6f5fd", "#c8dfec", "#a5c4d6"],
};

/** The side view of an aircraft. Hidden from screen readers, as the text beside it names the type. */
export function AircraftDrawing({ drawing, className }: { drawing: Drawing; className?: string }) {
  const id = useId();
  const outline = drawing.width / 700;

  return (
    <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} className={className} aria-hidden="true">
      <defs>
        {Object.entries(rounded).map(([tone, [top, middle, bottom]]) => (
          <linearGradient key={tone} id={`${id}-${tone}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="0.45" stopColor={middle} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        ))}
      </defs>
      <g stroke={OUTLINE} strokeLinejoin="round">
        {drawing.parts.map(({ d, tone }, i) =>
          tone === "line" || tone === "faint" ? (
            <path key={i} d={d} fill="none" strokeWidth={outline} opacity={tone === "line" ? 0.65 : 0.35} />
          ) : (
            <path
              key={i}
              d={d}
              fill={flat[tone] ?? `url(#${id}-${tone})`}
              strokeWidth={tone === "dark" ? 0 : outline}
            />
          )
        )}
      </g>
    </svg>
  );
}
