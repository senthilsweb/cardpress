import type { OrnamentDef } from "../ornamentkit";

/** One holly leaf, from its stalk at 0,0 to its tip at 38,0. */
const LEAF = "M0 0 Q4 -4 5 -10 Q10 -5 15 -12 Q19 -5 26 -9 Q28 -3 38 0 Q28 3 26 9 Q19 5 15 12 Q10 5 5 10 Q4 4 0 0 Z";

const def: OrnamentDef = {
  id: "holly",
  name: "Holly",
  occasions: ["Christmas"],
  render: ({ colour }) => (
    <g fill={colour}>
      {["", "matrix(-1 0 0 1 270 0)"].map((side) => (
        <g key={side} transform={side || undefined}>
          <path d="M32 15 H78" fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" />
          <circle cx={26} cy={15} r={2.4} />
          <path d={LEAF} transform="translate(125 16) rotate(180)" />
        </g>
      ))}
      <circle cx={129} cy={19} r={4.6} />
      <circle cx={141} cy={19} r={4.6} />
      <circle cx={135} cy={9.5} r={4.6} />
    </g>
  ),
};
export default def;
