import type { OrnamentDef } from "../ornamentkit";

/** A bell hanging from 0,0, about 18 wide and 20 tall. */
const BELL = "M0 0 C-7 1 -6 9 -9 14 H9 C6 9 7 1 0 0 Z M-2.6 15.6 A2.6 2.6 0 0 0 2.6 15.6 Z";

const def: OrnamentDef = {
  id: "bells",
  name: "Bells",
  occasions: ["Christmas"],
  render: ({ colour }) => (
    <g fill={colour}>
      <path d="M30 15 H92 M178 15 H240" fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" />
      <path d={BELL} transform="translate(133 7) rotate(24) scale(1.15)" />
      <path d={BELL} transform="translate(137 7) rotate(-24) scale(1.15)" />
      <path d="M135 7 C128 -1 116 0 118 6 C120 10 129 9 135 7 C142 -1 154 0 152 6 C150 10 141 9 135 7 Z" />
    </g>
  ),
};
export default def;
