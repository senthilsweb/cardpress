import type { OrnamentDef } from "../ornamentkit";

/** One arm of a flake of radius 14, pointing up from 0,0. */
const ARM = "M0 0 V-14 M-3.6 -12 L0 -8.4 L3.6 -12 M-3 -7.4 L0 -4.4 L3 -7.4";
const FLAKES: [number, number][] = [[135, 1], [99, 0.6], [171, 0.6]];

const def: OrnamentDef = {
  id: "snowflake",
  name: "Snowflakes",
  occasions: ["Christmas"],
  render: ({ colour }) => (
    <g fill="none" stroke={colour} strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 15 H80 M190 15 H240" strokeWidth={2} />
      {FLAKES.map(([x, s]) => (
        <g key={x} transform={`translate(${x} 15) scale(${s})`} strokeWidth={1.7 / s ** 0.5}>
          {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={ARM} transform={`rotate(${a})`} />)}
        </g>
      ))}
    </g>
  ),
};
export default def;
