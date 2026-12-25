import type { ReactNode } from "react";
import type { BackgroundDef, BgCtx } from "../../bgkit";
import { isDark, mix } from "@/lib/color";
import { between } from "@/lib/rng";
import { FIR, flake, Gift, Glow, Holly, theme, Twig } from "./3-christmas";
import { redCard, reds } from "./3-christmas-red";
import { f, tone, tones } from "./_kit";

const WHITE = "#fffdf9", GOLD = "#dca62f";

const scale = (c: BgCtx) => Math.min(c.u, c.area.w / 100, c.area.h / 100);
/** Paper layers cast a soft edge: the same shape, nudged, in a thin black. */
const lift = (d: string, dx: number, dy: number) => <path d={d} fill="#000" opacity={0.13} transform={`translate(${f(dx)} ${f(dy)})`} />;

/** A folded-paper star: each point has a light and a dark side. */
function Star({ x, y, r, turn, gold }: { x: number; y: number; r: number; turn: number; gold: string }) {
  const at = (i: number, q: number) => { const a = ((i * 36 - 90) * Math.PI) / 180; return `${f(Math.cos(a) * q)},${f(Math.sin(a) * q)}`; };
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)})`}>
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M0,0 L${at(i, i % 2 ? r * 0.42 : r)} L${at(i + 1, i % 2 ? r : r * 0.42)} Z`} fill={mix(gold, i % 2 ? "#ffffff" : "#6b4300", i % 2 ? 0.28 : 0.16)} />)}
    </g>
  );
}

/** Fir twigs, red berries and gold stars for a top left corner, drawn from 0,0 in units of k. */
function Spray({ c, k, stars }: { c: BgCtx; k: number; stars: boolean }) {
  const { pal, rng } = c;
  const fir = tones(pal, FIR), gold = tone(pal, GOLD), red = redCard(pal) ? WHITE : reds(pal), stem = "#6b4a2a";
  const berries = (x: number, y: number, list: [number, number, number][]) => (
    <g transform={`translate(${f(x * k)} ${f(y * k)})`}>
      {list.map(([dx, dy]) => <path key={`s${dx}`} d={`M0,0 Q${f(dx * 0.3 * k)},${f(dy * 0.8 * k)} ${f(dx * k)},${f(dy * k)}`} fill="none" stroke={stem} strokeWidth={0.4 * k} />)}
      {list.map(([dx, dy, r]) => <g key={dx}><circle cx={dx * k} cy={dy * k} r={r * k} fill={red} /><circle cx={(dx - r * 0.3) * k} cy={(dy - r * 0.35) * k} r={r * 0.24 * k} fill="#fff" opacity={0.7} /></g>)}
    </g>
  );
  return (
    <g>
      {[[-3, 1, 31, 4], [-2, 0, 27, 30], [0, -3, 24, 18], [0, 0, 32, 82], [-3, 4, 25, 56], [-4, 18, 18, 70]].map(([x, y, len, t], i) => <Twig key={i} x={x * k} y={y * k} size={len * k} turn={t + between(rng, -4, 4)} colours={fir} rng={rng} />)}
      {berries(3, 4, [[6, 1, 1.7], [9.4, 3.4, 1.9], [5.6, 5, 1.8], [10.4, -0.6, 1.4]])}
      {berries(2, 19, [[3.4, 2, 1.5], [6, 4.6, 1.6], [2.4, 6, 1.4]])}
      {stars && <Star x={20 * k} y={8.6 * k} r={3.5 * k} turn={12} gold={gold} />}
      {stars && <Star x={11.6 * k} y={17 * k} r={2.3 * k} turn={-14} gold={gold} />}
    </g>
  );
}

function corners(c: BgCtx, k: number, stars = true) {
  const { area } = c;
  return (
    <g>
      <g transform={`translate(${f(area.x)} ${f(area.y)})`}><Spray c={c} k={k} stars={stars} /></g>
      <g transform={`translate(${f(area.x + area.w)} ${f(area.y)}) scale(-1 1)`}><Spray c={c} k={k} stars={stars} /></g>
    </g>
  );
}

/** Snow falling down both sides, away from the words. */
function flurry(c: BgCtx, n: number, colour: string) {
  const { area, rng } = c, k = scale(c);
  return Array.from({ length: n }, (_, i) => {
    const reach = between(rng, 0.01, 0.12) * area.w, x = i % 2 ? area.x + reach : area.x + area.w - reach, y = area.y + between(rng, 0.3, 0.74) * area.h;
    return i % 3
      ? <circle key={i} cx={x} cy={y} r={between(rng, 0.25, 0.6) * k} fill={colour} opacity={between(rng, 0.35, 0.8)} />
      : <path key={i} d={flake(x, y, between(rng, 1, 2.2) * k, between(rng, 0, 60), i % 2)} fill="none" stroke={colour} strokeOpacity={0.7} strokeWidth={0.2 * k} strokeLinecap="round" />;
  });
}

/** Drifts of snow across the foot, in tints near the card's own colour so the footer reads. */
function drifts(c: BgCtx, heights: number[]) {
  const { area, pal } = c, k = scale(c), foot = area.y + area.h, dark = isDark(pal.base);
  return heights.map((h, i) => {
    const y = (x: number) => foot - h * k + Math.sin(((x - area.x) / area.w) * Math.PI * (2.2 + i * 0.5) + i * 1.9) * 1.1 * k;
    const d = `M${f(area.x)},${f(foot)} ${Array.from({ length: 31 }, (_, j) => { const x = area.x + (area.w * j) / 30; return `L${f(x)},${f(y(x))}`; }).join(" ")} L${f(area.x + area.w)},${f(foot)} Z`;
    const fill = mix(pal.base, dark ? "#ffffff" : "#a9b9cc", [0.24, 0.13, 0.05][i] ?? 0.05);
    return <g key={i}>{lift(d, 0, -0.35 * k)}<path d={d} fill={fill} /></g>;
  });
}

/** Red and white gabled houses, a snowman and a lamp in the snow, under fir and berries. */
function street(c: BgCtx) {
  const { area, pal, uid } = c;
  const k = scale(c);
  // a tall card has room for a larger scene
  const s = k * Math.min(Math.max(area.h / area.w, 1), 1.3);
  const red = redCard(pal) ? "#8f0d15" : reds(pal), glowing = "#ffd36b", fir = tones(pal, FIR), dark = "#3b2a22";
  const floor = area.y + area.h - 9 * k;
  const glow = `url(#lit-${uid})`;
  // a house w wide, its wall h high, standing at x (left side)
  const house = (x: number, w: number, h: number, wall: string, trim: string, key: string, stepped: boolean) => {
    const top = floor - h * s, mid = x + (w * s) / 2, W = w * s, peak = top - w * 0.62 * s;
    const roof = `M${f(x - 0.9 * s)},${f(top + 0.5 * s)} L${f(mid)},${f(peak)} L${f(x + W + 0.9 * s)},${f(top + 0.5 * s)} Z`;
    const win = (wx: number, wy: number, ww: number, wh: number) => (
      <g key={`${wx}${wy}`}>
        <rect x={mid + (wx - ww / 2) * s} y={wy} width={ww * s} height={wh * s} rx={0.2 * s} fill={glowing} stroke={trim} strokeWidth={0.32 * s} />
        <path d={`M${f(mid + wx * s)},${f(wy)} v${f(wh * s)} M${f(mid + (wx - ww / 2) * s)},${f(wy + (wh * s) / 2)} h${f(ww * s)}`} stroke={trim} strokeWidth={0.2 * s} />
      </g>
    );
    return (
      <g key={key}>
        <rect x={mid + W * 0.17} y={peak + 0.6 * s} width={1.7 * s} height={4 * s} fill={mix(red, "#000000", 0.25)} />
        <rect x={mid + W * 0.17 - 0.3 * s} y={peak + 0.1 * s} width={2.3 * s} height={0.9 * s} rx={0.45 * s} fill={WHITE} />
        <rect x={x} y={top} width={W} height={h * s + 2 * k} fill={wall} />
        {stepped
          ? <path d={`M${f(x)},${f(top)} ${[0, 1, 2, 3].map((i) => `v${f(-w * 0.15 * s)} h${f(W * 0.125)}`).join(" ")} ${[0, 1, 2, 3].map(() => `h${f(W * 0.125)} v${f(w * 0.15 * s)}`).join(" ")} Z`} fill={wall} />
          : <path d={`M${f(x)},${f(top + 0.1 * s)} L${f(mid)},${f(peak + 0.8 * s)} L${f(x + W)},${f(top + 0.1 * s)} Z`} fill={wall} />}
        {stepped
          ? [0, 1, 2, 3].flatMap((i) => [-1, 1].map((d) => <rect key={`${i}${d}`} x={mid + d * (W * (0.4375 - i * 0.125)) - W * 0.075} y={top - w * 0.15 * s * (i + 1) - 0.4 * s} width={W * 0.15} height={0.95 * s} rx={0.45 * s} fill={WHITE} stroke="#000" strokeOpacity={0.08} strokeWidth={0.1 * s} />))
          : <path d={roof} fill="none" stroke={WHITE} strokeWidth={1.35 * s} strokeLinejoin="round" strokeLinecap="round" />}
        {win(0, top - w * 0.24 * s, w * 0.2, w * 0.24)}
        {win(-w * 0.27, top + 1.2 * s, w * 0.22, 2.7)}
        {win(w * 0.27, top + 1.2 * s, w * 0.22, 2.7)}
        <rect x={mid - 1 * s} y={floor - 3.4 * s} width={2 * s} height={5 * s} rx={0.8 * s} fill={trim} />
        <circle cx={mid} cy={floor - 2.1 * s} r={0.55 * s} fill="none" stroke={fir[2]} strokeWidth={0.32 * s} />
      </g>
    );
  };
  const pine = (x: number, y: number, h: number, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) scale(${(h / 60).toFixed(3)})`}>
      {[[-32, 0, 20], [-46, -17, 16], [-60, -34, 11]].map(([t, b, w]) => (
        <g key={t}>
          <path d={`M0,${t} L${w},${b} Q0,${b + 5} ${-w},${b} Z`} fill={fir[t === -46 ? 1 : 0]} />
          <path d={`M0,${t} L${f(w * 0.6)},${f(t + (b - t) * 0.6)} Q${f(w * 0.25)},${f(t + (b - t) * 0.42)} 0,${f(t + (b - t) * 0.62)} Q${f(-w * 0.25)},${f(t + (b - t) * 0.42)} ${f(-w * 0.6)},${f(t + (b - t) * 0.6)} Z`} fill={WHITE} />
        </g>
      ))}
    </g>
  );
  const lamp = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y - 11 * s} r={5 * s} fill={glow} />
      <path d={`M${f(x)},${f(y)} V${f(y - 9 * s)} M${f(x - 0.9 * s)},${f(y)} H${f(x + 0.9 * s)}`} stroke={dark} strokeWidth={0.55 * s} strokeLinecap="round" />
      <path d={`M${f(x - 0.8 * s)},${f(y - 9.4 * s)} h${f(1.6 * s)} l${f(0.5 * s)},${f(-2.4 * s)} h${f(-2.6 * s)} Z`} fill={glowing} stroke={dark} strokeWidth={0.3 * s} />
      <path d={`M${f(x - 1.7 * s)},${f(y - 11.7 * s)} Q${f(x)},${f(y - 14.2 * s)} ${f(x + 1.7 * s)},${f(y - 11.7 * s)} Z`} fill={WHITE} stroke={dark} strokeWidth={0.22 * s} />
      <path d={`M${f(x)},${f(y - 8 * s)} q${f(-1.9 * s)},${f(-0.9 * s)} ${f(-1.7 * s)},${f(0.5 * s)} q${f(0.6 * s)},${f(0.7 * s)} ${f(1.7 * s)},${f(-0.5 * s)} q${f(1.9 * s)},${f(-0.9 * s)} ${f(1.7 * s)},${f(0.5 * s)} q${f(-0.6 * s)},${f(0.7 * s)} ${f(-1.7 * s)},${f(-0.5 * s)} Z`} fill={red} />
    </g>
  );
  const snowman = (x: number, y: number) => (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${(s / 10).toFixed(4)})`} strokeLinecap="round">
      <path d="M-17,-34 L-34,-47 M-30,-44 L-35,-39 M17,-34 L33,-50 M29,-46 L36,-44" stroke="#6b4a2a" strokeWidth={2.2} fill="none" />
      <g fill={WHITE} stroke="#9fb0c4" strokeOpacity={0.6} strokeWidth={1}>
        <circle cy={-13} r={22} />
        <circle cy={-60} r={13} />
        <circle cy={-39} r={17} />
      </g>
      <path d="M-13,-51 Q0,-43 13,-51 L13,-45 Q0,-37 -13,-45 Z M5,-44 L14,-26 L7,-24 L0,-42 Z" fill={red} />
      <path d="M-13,-67 Q-12,-86 2,-86 Q14,-84 13,-67 Z" fill={red} />
      <rect x={-15} y={-70} width={30} height={6.5} rx={3.2} fill={WHITE} stroke="#9fb0c4" strokeOpacity={0.6} strokeWidth={0.8} />
      <circle cx={2} cy={-88} r={4} fill={WHITE} stroke="#9fb0c4" strokeOpacity={0.6} strokeWidth={0.8} />
      <circle cx={-4.5} cy={-60} r={1.7} fill={dark} /><circle cx={5} cy={-60} r={1.7} fill={dark} />
      <path d="M0,-57 L11,-54.5 L0,-53 Z" fill="#ec8a2c" />
      <circle cy={-33} r={1.7} fill={dark} /><circle cy={-26} r={1.7} fill={dark} />
    </g>
  );
  const x0 = area.x, right = area.x + area.w;
  const cream = "#f7e6cf";
  return (
    <g>
      <Glow id={`lit-${uid}`} colour="#ffc94f" strength={0.55} />
      {flurry(c, 34, redCard(pal) || isDark(pal.base) ? "#ffffff" : mix(reds(pal), "#ffffff", 0.35))}
      {drifts(c, [13])}
      {pine(x0 + 1.5 * s, floor + 0.4 * k, 17 * s, "p1")}
      {pine(right - 2 * s, floor + 0.4 * k, 16 * s, "p2")}
      {pine(right - 8.5 * s, floor + 0.6 * k, 10.5 * s, "p3")}
      {house(x0 + 4.5 * s, 9.6, 7.4, red, WHITE, "h1", false)}
      {house(x0 + 15 * s, 7.4, 9, cream, red, "h2", true)}
      {house(x0 + 23.4 * s, 9, 6, red, WHITE, "h3", false)}
      {lamp(x0 + 34.6 * s, floor + 1.6 * k)}
      {drifts(c, [8.6]).map((d, i) => <g key={`d${i}`}>{d}</g>)}
      {snowman(right - 13.5 * s, floor + 1.2 * k)}
      {corners(c, k)}
    </g>
  );
}

/** A red pickup bringing a fir home through the snow. */
function truck(c: BgCtx) {
  const { area, pal, uid } = c;
  const k = scale(c), s = k * Math.min(Math.max(area.h / area.w, 1), 1.25);
  const onRed = redCard(pal), body = onRed ? WHITE : reds(pal), shade = mix(body, "#000000", onRed ? 0.12 : 0.24), trim = onRed ? "#b3121b" : WHITE;
  const fir = tones(pal, FIR), dark = "#2b2523", chrome = "#d9dde2";
  const x = area.x + 5 * k, y = area.y + area.h - 9 * k;
  const wheel = (wx: number) => (
    <g key={wx}>
      <circle cx={wx} cy={-9} r={9} fill={dark} />
      <circle cx={wx} cy={-9} r={5.4} fill={chrome} />
      <circle cx={wx} cy={-9} r={2.2} fill={body} />
    </g>
  );
  return (
    <g>
      <Glow id={`beam-${uid}`} colour="#ffd36b" strength={0.7} />
      {flurry(c, 40, isDark(pal.base) ? "#ffffff" : mix(reds(pal), "#ffffff", 0.35))}
      {drifts(c, [11.5])}
      {[[0.86, 6], [0.91, 9.5], [0.97, 12]].map(([t, h]) => {
        const px = area.x + area.w * t;
        return <path key={t} d={`M${f(px)},${f(y - h * k)} L${f(px + h * 0.34 * k)},${f(y + k)} H${f(px - h * 0.34 * k)} Z`} fill={mix(pal.base, onRed ? "#4d0810" : reds(pal), onRed ? 0.4 : t !== 0.91 ? 0.85 : 0.55)} />;
      })}
      <g transform={`translate(${f(x)} ${f(y + 1.6 * k)}) scale(${(s * 0.33).toFixed(4)})`}>
        <circle cx={113} cy={-24} r={20} fill={`url(#beam-${uid})`} />
        {/* the tree lies in the bed, tip to the back */}
        <g transform="translate(47 -38) rotate(-82)">
          <rect x={-2.6} y={-4} width={5.2} height={13} fill="#6b4a2a" />
          {[[-26, 0, 17], [-41, -13, 14.5], [-56, -27, 11]].map(([t, b, w], i) => (
            <g key={t}>
              <path d={`M0,${t} L${w},${b} q${-w / 3},4 ${-w * 0.667},0 q${-w / 3},4 ${-w * 0.667},0 q${-w / 3},4 ${-w * 0.667},0 Z`} fill={fir[i === 1 ? 1 : 0]} stroke={fir[0]} strokeWidth={0.6} />
              <path d={`M${-w * 0.55},${b - 5} Q0,${b + 1} ${w * 0.55},${b - 7}`} stroke="#f0c45a" strokeWidth={1.2} fill="none" />
              <circle cx={w * 0.4} cy={b - 3} r={1.9} fill="#d3222c" /><circle cx={-w * 0.25} cy={b - 6} r={1.9} fill={WHITE} />
            </g>
          ))}
        </g>
        {/* bed, cab and bonnet */}
        <path d="M2,-32 H53 V-10 H4 Q0,-10 0,-14 V-30 Q0,-32 2,-32 Z" fill={body} />
        <path d="M0,-33.5 H54 V-29.5 H0 Z" fill={shade} />
        <path d="M53,-10 V-48 Q53,-56 61,-56 H76 Q82,-56 84,-50 L89,-35 H104 Q114,-34 114,-24 V-10 Z" fill={body} />
        <path d="M58,-36 V-47 Q58,-51 62,-51 H75 Q79,-51 80,-48 L84,-36 Z" fill={mix("#bfe0ee", "#ffffff", 0.35)} stroke={shade} strokeWidth={1.4} />
        <path d="M70,-51 V-12 M55,-33 V-12" stroke={shade} strokeWidth={1.1} fill="none" />
        <rect x={72} y={-31} width={6} height={1.8} rx={0.9} fill={chrome} />
        <path d="M8,-26 H48 M8,-20 H48" stroke={shade} strokeWidth={1} />
        <path d="M12,-9 A13,13 0 0 1 38,-9 Z M81,-9 A13,13 0 0 1 107,-9 Z" fill={shade} />
        <rect x={-3} y={-13} width={8} height={4} rx={1.6} fill={chrome} />
        <rect x={107} y={-13.5} width={11} height={4.5} rx={2} fill={chrome} />
        <circle cx={111} cy={-24} r={3.8} fill="#ffe08a" stroke={chrome} strokeWidth={1.3} />
        <g transform="translate(116 -17)"><circle r={4.8} fill="none" stroke={fir[1]} strokeWidth={2.6} /><path d="M0,4 l-3,4 M0,4 l3,4" stroke={trim === WHITE ? "#d3222c" : trim} strokeWidth={1.8} strokeLinecap="round" /></g>
        <path d="M55,-55 Q58,-60 64,-59 Q70,-62 77,-58 Q83,-57 83,-53 Q70,-56 55,-54 Z" fill={WHITE} stroke="#000" strokeOpacity={0.12} strokeWidth={0.6} />
        {wheel(25)}
        {wheel(94)}
      </g>
      {drifts(c, [7.6]).map((d, i) => <g key={i}>{d}</g>)}
      {corners(c, k * 0.9, false)}
    </g>
  );
}

/** Knitted stockings hung from a cord in the top corners, and presents on the floor. */
function stockings(c: BgCtx) {
  const { area, pal, rng } = c;
  const k = scale(c), onRed = redCard(pal), red = onRed ? "#7d0a12" : reds(pal), cord = onRed ? WHITE : reds(pal), fir = tones(pal, FIR), gold = tone(pal, GOLD);
  const right = area.x + area.w, foot = area.y + area.h, floor = foot - 7.5 * k;
  const LEG = "M-9,0 V22 C-9,27 -11,29 -11,34 C-11,42 -3,44 3,43 L17,40 C25,38 26,28 19,26 C13,25 9,25 9,20 V0 Z";
  const sock = (x: number, y: number, size: number, turn: number, kind: number, key: string) => {
    const main = kind % 2 ? WHITE : red, other = kind % 2 ? red : WHITE;
    return (
      <g key={key} transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(${((size * k) / 50).toFixed(4)})`}>
        <path d="M8,-7 q5,-7 0,-11" fill="none" stroke={other === WHITE ? red : other} strokeWidth={1.8} />
        <path d={LEG} fill="#000" opacity={0.13} transform="translate(1.6 2)" />
        <path d={LEG} fill={main} stroke="#000" strokeOpacity={0.12} strokeWidth={0.7} />
        {kind === 0 && [6, 13, 20].map((sy) => <path key={sy} d={flake(0, sy + 1, 3, 0, 0)} stroke={other} strokeWidth={0.9} strokeLinecap="round" fill="none" />)}
        {kind === 1 && [4, 10.5, 17].map((sy) => <rect key={sy} x={-9} y={sy} width={18} height={3.3} fill={other} />)}
        {kind === 2 && [5, 12, 19].map((sy) => <path key={sy} d={`M-9,${sy} l3,3 l3,-3 l3,3 l3,-3 l3,3 l3,-3`} fill="none" stroke={other} strokeWidth={1.5} />)}
        {kind === 3 && [[-4, 5], [4, 9], [-4, 14], [4, 18]].map(([dx, dy]) => <circle key={dy} cx={dx} cy={dy} r={1.7} fill={other} />)}
        <path d="M17,40 C25,38 26,28 19,26 C15,29 14,36 17,40 Z M-11,33 C-11,41 -5,43.5 0,43.3 C-1,37 -5,34 -11,33 Z" fill={other} />
        <rect x={-12} y={-9} width={24} height={10} rx={4} fill={kind % 2 ? red : WHITE} stroke="#000" strokeOpacity={0.14} strokeWidth={0.7} />
      </g>
    );
  };
  const side = (d: 1 | -1) => {
    const X = (dx: number) => (d === 1 ? area.x + dx * k : right - dx * k);
    const n = d === 1 ? 0 : 2;
    return (
      <g key={d}>
        <path d={`M${f(X(-1))},${f(area.y + 5 * k)} Q${f(X(16))},${f(area.y + 7 * k)} ${f(X(33))},${f(area.y - k)}`} fill="none" stroke={cord} strokeWidth={0.45 * k} />
        <g transform={`translate(${f(X(0))} ${f(area.y)}) scale(${d} 1)`}>
          {[[-3, 3, 19, 8], [14, 4.5, 15, 186], [14, 4.5, 14, -12], [33, -1, 15, 160]].map(([tx, ty, len, t], i) => <Twig key={i} x={tx * k} y={ty * k} size={len * k} turn={t} colours={fir} rng={rng} />)}
        </g>
        {sock(X(8), area.y + 9 * k, 17, between(rng, -5, 5), n, "a")}
        {sock(X(d === 1 ? 21.5 : 23), area.y + 7.4 * k, 13, between(rng, -5, 5), n + 1, "b")}
        {[[3, 5.4], [14.5, 5.6], [28.5, 2]].map(([dx, dy]) => <g key={dx}>{[[0, 0], [1.5, 0.6], [0.5, 1.6]].map(([a, b]) => <circle key={a} cx={X(dx + a)} cy={area.y + (dy + b) * k} r={0.95 * k} fill={onRed ? gold : red} />)}</g>)}
      </g>
    );
  };
  return (
    <g>
      {flurry(c, 36, onRed || isDark(pal.base) ? "#ffffff" : mix(reds(pal), "#ffffff", 0.35))}
      {side(1)}
      {side(-1)}
      <rect x={area.x} y={floor} width={area.w} height={foot - floor} fill={onRed ? "#000" : reds(pal)} opacity={0.07} />
      <Gift x={area.x + 9.5 * k} y={floor} w={11 * k} h={10 * k} paper={red} ribbon={WHITE} />
      <g stroke="#000" strokeOpacity={0.12} strokeWidth={0.2 * k}><Gift x={area.x + 20.5 * k} y={floor} w={9 * k} h={13.5 * k} paper={WHITE} ribbon={red} /></g>
      <Gift x={area.x + 29.5 * k} y={floor} w={7.5 * k} h={5.5 * k} paper={red} ribbon={gold} />
      <Holly x={right - 8 * k} y={floor - 1.6 * k} size={9 * k} turn={0} leaf={fir[1]} vein={fir[2]} berry={onRed ? WHITE : red} />
    </g>
  );
}

/** Layers of cut paper curling in from both sides, with paper snowflakes. */
function paper(c: BgCtx) {
  const { area, pal, rng } = c;
  const k = scale(c), onRed = redCard(pal), right = area.x + area.w;
  const main = onRed ? WHITE : reds(pal);
  const layers = [mix(main, pal.base, 0.72), mix(main, pal.base, 0.42), main, onRed ? "#f3dcd9" : mix(main, "#000000", 0.24)];
  const end = area.h * 0.9;
  // the edge of one layer, from the top towards the side: it thins to nothing above the footer
  const sheet = (reach: number, wave: number) => {
    const n = 44;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, w = reach * k * (0.2 + 0.8 * (1 - t) ** 3.8) * Math.min(1, (1 - t) * 5) + Math.sin(t * Math.PI * 5 + wave) * 1.5 * k * Math.min(1, (1 - t) * 4) * Math.min(1, t * 6);
      return `L${f(Math.max(w, 0))},${f(t * end)}`;
    });
    return `M0,0 ${pts.join(" ")} L0,${f(end)} Z`;
  };
  const side = (d: 1 | -1) => (
    <g key={d} transform={`translate(${f(d === 1 ? area.x : right)} ${f(area.y)}) scale(${d} 1)`}>
      {[[29, 0.4], [24.5, 1.9], [19.5, 3.3], [10.5, 4.6]].map(([reach, wave], i) => {
        const p = sheet(reach, wave + (d === 1 ? 0 : 1.1));
        return <g key={i}>{lift(p, 0.55 * k, 0.4 * k)}<path d={p} fill={layers[i]} /></g>;
      })}
      {[[6, 6, 5, 0], [14, 4, 2.4, 1], [4.6, 18, 3.2, 1], [3.4, 29, 2.2, 0], [2.6, 44, 1.8, 1], [2.6, 58, 1.6, 0]].map(([x, y, r, kind]) => (
        <g key={y} fill="none" strokeLinecap="round">
          <path d={flake(x * k, (y / 100) * area.h, r * k, between(rng, 0, 60), kind)} stroke={onRed ? pal.base : WHITE} strokeWidth={0.13 * r * k} />
        </g>
      ))}
    </g>
  );
  const loose: ReactNode[] = Array.from({ length: 16 }, (_, i) => {
    const reach = between(rng, 0.07, 0.115) * area.w, x = i % 2 ? area.x + reach : right - reach;
    return <path key={i} d={flake(x, area.y + between(rng, 0.64, 0.88) * area.h, between(rng, 0.8, 1.9) * k, between(rng, 0, 60), i % 2)} fill="none" stroke={main} strokeOpacity={0.55} strokeWidth={0.2 * k} strokeLinecap="round" />;
  });
  return <g>{loose}{side(1)}{side(-1)}</g>;
}

/** A candy-striped border with holly at its corners. */
function stripes(c: BgCtx) {
  const { area, pal, uid } = c;
  const k = scale(c), onRed = redCard(pal), red = onRed ? "#8a0b13" : reds(pal), fir = tones(pal, FIR);
  const b = 1.9 * k, step = 3.2 * k, r = 2.2 * k;
  const berry = onRed ? WHITE : red;
  const n = Math.ceil((area.w + area.h) / step) + 2;
  const inner = `M${f(area.x + b + r)},${f(area.y + b)} H${f(area.x + area.w - b - r)} q${f(r)},0 ${f(r)},${f(r)} V${f(area.y + area.h - b - r)} q0,${f(r)} ${f(-r)},${f(r)} H${f(area.x + b + r)} q${f(-r)},0 ${f(-r)},${f(-r)} V${f(area.y + b + r)} q0,${f(-r)} ${f(r)},${f(-r)} Z`;
  const line = 0.35 * k;
  const holly = (x: number, y: number, size: number, turn: number) => <Holly x={area.x + x} y={area.y + y} size={size * k} turn={turn} leaf={fir[1]} vein={fir[2]} berry={berry} />;
  return (
    <g>
      <mask id={`rim-${uid}`} maskUnits="userSpaceOnUse" x={area.x} y={area.y} width={area.w} height={area.h}>
        <rect x={area.x} y={area.y} width={area.w} height={area.h} fill="#fff" />
        <path d={inner} fill="#000" />
      </mask>
      <g mask={`url(#rim-${uid})`}>
        <rect x={area.x} y={area.y} width={area.w} height={area.h} fill={WHITE} />
        {Array.from({ length: n }, (_, i) => {
          const x = area.x + i * step;
          return <path key={i} d={`M${f(x)},${f(area.y)} h${f(step / 2)} l${f(-area.h)},${f(area.h)} h${f(-step / 2)} Z`} fill={red} />;
        })}
      </g>
      <path d={inner} fill="none" stroke={onRed ? WHITE : red} strokeWidth={line} />
      {flurry(c, 40, onRed || isDark(pal.base) ? "#ffffff" : mix(reds(pal), "#ffffff", 0.35))}
      {[1, -1].map((d) => (
        <g key={d} transform={d === 1 ? undefined : `translate(${f(2 * area.x + area.w)} 0) scale(-1 1)`}>
          <Twig x={area.x + 2 * k} y={area.y + 3 * k} size={24 * k} turn={10} colours={fir} rng={c.rng} />
          <Twig x={area.x + 3 * k} y={area.y + 2 * k} size={24 * k} turn={78} colours={fir} rng={c.rng} />
          <Twig x={area.x + 2 * k} y={area.y + 2 * k} size={20 * k} turn={44} colours={fir} rng={c.rng} />
          {holly(9.5 * k, 9 * k, 19, 45)}
          {holly(4.6 * k, 21 * k, 9, 80)}
          {holly(21 * k, 4.8 * k, 9, 8)}
        </g>
      ))}
    </g>
  );
}

const white = { ...theme, frames: true, palette: "snow-red", keywords: [...theme.keywords, "red", "white", "red and white"] };
const defs: BackgroundDef[] = [
  { id: "christmas-street", name: "Snowy street", hint: "Red and white houses, a snowman, fir and berries", render: street, ...white, keywords: [...white.keywords, "snowman", "houses", "snow", "star"] },
  { id: "christmas-truck", name: "Bringing the tree home", hint: "A red pickup in the snow", render: truck, ...white, keywords: [...white.keywords, "truck", "car", "snow"] },
  { id: "christmas-stockings", name: "Stockings", hint: "Knitted stockings and presents", render: stockings, ...white, keywords: [...white.keywords, "socks", "present"] },
  { id: "christmas-paper", name: "Paper snowflakes", hint: "Layers of red cut paper", render: paper, ...white, palette: "red-white", keywords: [...white.keywords, "snow", "papercut"] },
  { id: "christmas-stripes", name: "Candy stripes", hint: "Striped border with holly", render: stripes, ...white, keywords: [...white.keywords, "border", "holly"] },
];
export default defs;
