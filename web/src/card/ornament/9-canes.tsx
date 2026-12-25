import type { OrnamentDef } from "../ornamentkit";

/** A candy cane as separate stripes, its foot at 0,0. */
const CANE = "M0 0 V-15 A4.6 4.6 0 0 1 9.2 -15 V-13";

const def: OrnamentDef = {
  id: "canes",
  name: "Candy canes",
  occasions: ["Christmas"],
  render: ({ colour }) => (
    <g fill="none" stroke={colour}>
      <path d="M30 15 H98 M172 15 H240" strokeWidth={2} strokeLinecap="round" />
      {["translate(133.5 28) rotate(-30)", "translate(136.5 28) scale(-1 1) rotate(-30)"].map((t) => (
        <path key={t} d={CANE} transform={`${t} scale(1.2)`} strokeWidth={4} strokeDasharray="3.4 1.3" />
      ))}
      <path d="M112 15 l2.6 -2.6 l2.6 2.6 l-2.6 2.6 Z M152.8 15 l2.6 -2.6 l2.6 2.6 l-2.6 2.6 Z" fill={colour} stroke="none" />
    </g>
  ),
};
export default def;
