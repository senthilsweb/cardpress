import type { ReactNode } from "react";
import type { Palette } from "@/lib/types";
import type { BackgroundDef, BgCtx } from "../../bgkit";
import { hexToRgb, isDark, mix } from "@/lib/color";
import { between } from "@/lib/rng";
import { Bauble, FIR, flake, Glow, Holly, theme, Twig } from "./3-christmas";
import { f, tone, tones } from "./_kit";

const RED = "#c0202b", GOLD = "#e3b04b", CREAM = "#fdf3df";

export const redCard = (p: Palette) => {
  const [r, g, b] = hexToRgb(p.base);
  return r > 90 && r > g * 2 && r > b * 2;
};
/** Red that shows on the card: on a red one, a brighter shade. */
export const reds = (p: Palette) => (redCard(p) ? "#d9303a" : tone(p, RED));

/** A present seen from above: gold ribbon down one side and across the foot, with a large bow. The middle stays clear. */
function wrap(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const gold = tone(pal, GOLD), shade = mix(gold, "#5a3305", 0.35), light = mix(gold, "#ffffff", 0.45);
  const right = area.x + area.w, foot = area.y + area.h;
  const paper = mix(pal.base, isDark(pal.base) ? "#ffffff" : "#000000", 0.1);
  const vx = area.x + 4.6 * k, hy = area.y + 13 * k, w = 5 * k; // left of where the footer starts
  const dots: ReactNode[] = [];
  const cell = 10 * k;
  for (let y = area.y, row = 0; y < foot + cell; y += cell * 0.8, row++)
    for (let x = area.x + (row % 2 ? cell / 2 : 0); x < right + cell; x += cell)
      dots.push(row % 2 ? <circle key={`${row}-${f(x)}`} cx={x} cy={y} r={0.45 * k} fill={paper} /> : <path key={`${row}-${f(x)}`} d={flake(x, y, 2 * k, 0, 0)} stroke={paper} strokeWidth={0.32 * k} strokeLinecap="round" fill="none" />);
  const band = (x: number, y: number, bw: number, bh: number, tall: boolean) => (
    <g>
      <rect x={x} y={y} width={bw} height={bh} fill={gold} />
      {[0.14, 0.86].map((t) => (tall
        ? <line key={t} x1={x + bw * t} x2={x + bw * t} y1={y} y2={y + bh} stroke={light} strokeWidth={0.35 * k} />
        : <line key={t} x1={x} x2={x + bw} y1={y + bh * t} y2={y + bh * t} stroke={light} strokeWidth={0.35 * k} />))}
    </g>
  );
  // one loop of the bow, pointing right from 0,0
  const loop = "M0,0 C8,-16 30,-22 36,-10 C40,0 30,10 0,0 Z";
  const tail = "M0,0 C6,10 10,20 22,32 L15,33 L14,40 C4,28 -2,14 0,0 Z";
  const turn = between(rng, -3, 3);
  return (
    <g>
      {dots}
      {band(area.x, hy - w / 2, area.w, w, false)}
      {band(vx - w / 2, area.y, w, area.h, true)}
      <g transform={`translate(${f(vx)} ${f(hy)}) rotate(${f(turn)}) scale(${(0.4 * k).toFixed(3)})`} stroke={shade} strokeWidth={0.9} strokeLinejoin="round">
        {[["", 1], ["scale(-1 1)", 1]].map(([t]) => <path key={`t${t}`} d={tail} fill={mix(gold, shade, 0.3)} transform={`${t} rotate(8)`} />)}
        {["rotate(-14)", "scale(-1 1) rotate(-14)", "rotate(22)", "scale(-1 1) rotate(22)"].map((t) => (
          <g key={t} transform={t}>
            <path d={loop} fill={gold} />
            <path d="M4,-2 C12,-11 26,-14 30,-8 C32,-3 22,1 4,-2 Z" fill={shade} opacity={0.55} stroke="none" />
            <path d="M8,-10 C16,-17 28,-18 33,-11" fill="none" stroke={light} strokeWidth={1.6} strokeLinecap="round" />
          </g>
        ))}
        <rect x={-6} y={-6.5} width={12} height={13} rx={4} fill={gold} />
        <path d="M-2,-4 V4 M2,-4 V4" stroke={shade} strokeWidth={0.8} />
      </g>
    </g>
  );
}

/** A striped candy cane about 100 units tall, its foot at 0,0, hooking right. */
function Cane({ x, y, s, turn, red, white, id }: { x: number; y: number; s: number; turn: number; red: string; white: string; id: string }) {
  const d = "M0,0 V-72 A17,17 0 0 1 34,-72 V-62";
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(${s.toFixed(3)})`} fill="none" strokeLinecap="round">
      <mask id={id} maskUnits="userSpaceOnUse" x={-12} y={-104} width={62} height={118}>
        <path d={d} stroke="#fff" strokeWidth={11} />
      </mask>
      <path d={d} stroke="#000" strokeOpacity={0.18} strokeWidth={13.4} />
      <path d={d} stroke={white} strokeWidth={12} />
      <g mask={`url(#${id})`} stroke={red} strokeLinecap="butt">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-10,${8 - i * 14} L52,${-28 - i * 14}`} strokeWidth={5.4} />)}
      </g>
      <path d="M-3,-4 V-72 A20,20 0 0 1 14,-91" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.6} />
    </g>
  );
}

/** Crossed candy canes, holly and mint sweets in the corners, leaving the middle for the words. */
function canes(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const fir = tones(pal, FIR), red = "#c81e2b", white = "#fffaf0", gold = tone(pal, GOLD);
  const right = area.x + area.w, floor = area.y + area.h * 0.925;
  const berry = redCard(pal) ? gold : reds(pal);
  const mint = (x: number, y: number, r: number, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) rotate(${f(between(rng, 0, 60))})`}>
      <circle r={r * 1.06} fill="#000" opacity={0.16} />
      <circle r={r} fill={white} />
      {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={`M0,0 Q${f(r * 0.62)},${f(-r * 0.12)} ${f(r * 0.98 * Math.cos(-0.1))},${f(-r * 0.1)} A${f(r)},${f(r)} 0 0 1 ${f(r * 0.86)},${f(r * 0.5)} Q${f(r * 0.5)},${f(r * 0.36)} 0,0 Z`} fill={red} transform={`rotate(${a})`} />)}
      <circle r={r} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={r * 0.1} />
    </g>
  );
  const flakes = Array.from({ length: 34 }, (_, i) => {
    const x = i % 2 ? area.x + between(rng, 0.01, 0.1) * area.w : right - between(rng, 0.01, 0.1) * area.w;
    return <path key={`f${i}`} d={flake(x, area.y + between(rng, 0.2, 0.7) * area.h, between(rng, 0.7, 2) * k, between(rng, 0, 60), i % 2)} fill="none" stroke={pal.sub} strokeOpacity={0.55} strokeWidth={0.17 * k} strokeLinecap="round" />;
  });
  const corner = (side: 1 | -1) => (
    <g key={side} transform={side === 1 ? `translate(${f(area.x)} ${f(area.y)})` : `translate(${f(right)} ${f(area.y)}) scale(-1 1)`}>
      {[[-3, 2, 30, 6], [0, -2, 27, 32], [0, 0, 30, 80], [-3, 3, 25, 56], [12, -4, 17, 14]].map(([dx, dy, len, t], i) => <Twig key={i} x={dx * k} y={dy * k} size={len * k} turn={t + between(rng, -4, 4)} colours={fir} rng={rng} />)}
      <Holly x={11 * k} y={8 * k} size={18 * k} turn={18} leaf={fir[1]} vein={fir[2]} berry={berry} />
    </g>
  );
  const pair = (x: number, s: number, key: string) => (
    <g key={key}>
      <Cane x={x + 7 * k} y={floor} s={s * k} turn={-22} red={red} white={white} id={`${key}a-${uid}`} />
      <g transform={`translate(${f(2 * x)} 0) scale(-1 1)`}><Cane x={x + 7 * k} y={floor} s={s * k} turn={-22} red={red} white={white} id={`${key}b-${uid}`} /></g>
      <Holly x={x} y={floor - 14.5 * k * (s / 0.32)} size={14 * k * (s / 0.32)} turn={0} leaf={fir[1]} vein={fir[2]} berry={berry} />
    </g>
  );
  return (
    <g>
      {flakes}
      {corner(1)}
      {corner(-1)}
      {pair(area.x + 17 * k, 0.32, "l")}
      {mint(right - 7 * k, floor - 3.4 * k, 3.4 * k, "m1")}
      {mint(right - 14.4 * k, floor - 2.6 * k, 2.6 * k, "m2")}
      {mint(right - 10.4 * k, floor - 8 * k, 2.4 * k, "m3")}
    </g>
  );
}

/* Fifteen rows of a knitted reindeer, 17 stitches wide: x is a stitch in the light wool. */
const DEER = [
  "x...x............", ".x.x..x..........", "x.xx.x...........", ".xxxx............", "..xx.............", "..xxx............", "xxxxx............",
  ".xxxxxxxxxxxxx.x.", "...xxxxxxxxxxxx..", "...xxxxxxxxxxx...", "...xxxxxxxxxxx...", "...xx.xx.xx.xx...", "...x..x...x..x...", "...x..x...x..x...", "...x..x...x..x...",
];
const TREE = ["....x....", "...xxx...", "..xxxxx..", "...xxx...", "..xxxxx..", ".xxxxxxx.", "..xxxxx..", ".xxxxxxx.", "xxxxxxxxx", "....x....", "....x...."];
const STAR = ["x..x..x", ".x.x.x.", "..xxx..", "xxx.xxx", "..xxx..", ".x.x.x.", "x..x..x"];

/** Knitted bands of reindeer, firs and stars along the top and the foot, like a Christmas jumper. */
function knit(c: BgCtx) {
  const { area, u, pal } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const dark = isDark(pal.base);
  const wool = dark ? CREAM : reds(pal), gold = dark ? tone(pal, GOLD) : tone(pal, "#1f6b45");
  const ground = mix(pal.base, dark ? "#000000" : "#ffffff", dark ? 0.16 : 0.5);
  const foot = area.y + area.h, wide = 0.92 * k, fine = 0.62 * k;
  // one stitch is a small V, st wide
  const v = (st: number, x: number, y: number) => `M${f(x)},${f(y)} l${f(st / 2)},${f(st * 0.62)} l${f(st / 2)},${f(-st * 0.62)} v${f(st * 0.5)} l${f(-st / 2)},${f(st * 0.62)} l${f(-st / 2)},${f(-st * 0.62)} Z `;
  const cx = area.x + area.w / 2;
  const line = (st: number, top: number, on: (i: number) => boolean) => {
    const half = Math.ceil(area.w / st / 2) + 1;
    return Array.from({ length: half * 2 + 1 }, (_, i) => (on(Math.abs(i - half)) ? v(st, cx + (i - half - 0.5) * st, top) : "")).join("");
  };
  const put = (art: string[], left: number, top: number, flip: boolean) =>
    art.map((row, y) => [...row].map((ch, i) => (ch === "x" ? v(fine, cx + (left + (flip ? row.length - 1 - i : i) - 0.5) * fine, top + y * fine) : "")).join("")).join("");
  // a fir in the middle, deer facing it from both sides, then the pattern repeats
  const figures = (top: number) => {
    let d = put(TREE, -4, top + 4 * fine, false);
    for (let at = 8, i = 0; at * fine < area.w / 2 + 2 * fine; i++) {
      const art = i % 3 === 0 ? DEER : i % 3 === 1 ? STAR : TREE, w = art[0].length;
      const y = top + (15 - art.length) * (art === STAR ? 0.5 : 1) * fine;
      d += put(art, at, y, false) + put(art, -at - w + 1, y, true);
      at += w + 3;
    }
    return d;
  };
  // one band around the logo, one between a greeting's sign-off and the footer
  const top = area.y, low = foot - 15.6 * k;
  return (
    <g>
      <rect x={area.x} y={top} width={area.w} height={9.6 * k} fill={ground} />
      <path d={[0, 1, 2].map((y) => line(wide, top + (7.5 + y) * wide, (i) => i % 6 === y || i % 6 === (6 - y) % 6)).join("")} fill={wool} />
      <path d={line(wide, top + 12 * wide, (i) => i % 2 === 0)} fill={gold} />
      <rect x={area.x} y={low} width={area.w} height={foot - low} fill={ground} />
      <path d={figures(low + 0.9 * k)} fill={wool} />
    </g>
  );
}

/** Strings of coloured lights looping across the top and down the sides. */
function lights(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const whole = c.mask === "none";
  const cols = redCard(pal) ? tones(pal, [GOLD, CREAM, "#3f9a63", "#f2c464"]) : tones(pal, [GOLD, RED, "#3f9a63", "#3f8fc4"]);
  const wire = mix(pal.base, isDark(pal.base) ? "#000000" : "#1f3d2c", isDark(pal.base) ? 0.5 : 0.75);
  const right = area.x + area.w;
  const out: ReactNode[] = [];
  const swag = (x1: number, y1: number, x2: number, y2: number, sag: number, n: number, key: string, size: number) => {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2;
    out.push(<path key={key} d={`M${f(x1)},${f(y1)} Q${f(cx)},${f(cy)} ${f(x2)},${f(y2)}`} fill="none" stroke={wire} strokeWidth={0.42 * u} />);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, m = 1 - t;
      const x = m * m * x1 + 2 * m * t * cx + t * t * x2, y = m * m * y1 + 2 * m * t * cy + t * t * y2, r = size * u, col = (i + key.length) % cols.length;
      out.push(
        <g key={`${key}${i}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(between(rng, -14, 14))})`}>
          <circle cy={r * 1.5} r={r * 3.4} fill={`url(#b${col}-${uid})`} />
          <rect x={-r * 0.42} y={-r * 0.2} width={r * 0.84} height={r * 0.8} rx={r * 0.12} fill={wire} />
          <path d={`M${f(-r * 0.5)},${f(r * 0.55)} C${f(-r * 1.25)},${f(r * 1.4)} ${f(-r * 0.6)},${f(r * 2.5)} 0,${f(r * 3)} C${f(r * 0.6)},${f(r * 2.5)} ${f(r * 1.25)},${f(r * 1.4)} ${f(r * 0.5)},${f(r * 0.55)} Z`} fill={cols[col]} />
          <ellipse cx={-r * 0.3} cy={r * 1.3} rx={r * 0.16} ry={r * 0.42} fill="#fff" opacity={0.75} />
        </g>
      );
    }
  };
  const y = (t: number) => area.y + area.h * t, x = (t: number) => area.x + area.w * t;
  if (whole) {
    const n = Math.max(4, Math.round(area.w / u / 24));
    swag(area.x - 2 * u, y(0.02), x(0.34), area.y - 2 * u, 7 * u, n, "a", 1.5);
    swag(right + 2 * u, y(0.02), x(0.66), area.y - 2 * u, 7 * u, n, "bb", 1.5);
    swag(area.x - 2 * u, y(0.13), x(0.27), area.y - 2 * u, 10 * u, n + 1, "ccc", 1.7);
    swag(right + 2 * u, y(0.13), x(0.73), area.y - 2 * u, 10 * u, n + 1, "dddd", 1.7);
    swag(area.x - 2 * u, y(0.86), x(0.5), y(0.875), 1.8 * u, Math.round(n * 1.6), "e", 1.4);
    swag(x(0.5), y(0.875), right + 2 * u, y(0.86), 1.8 * u, Math.round(n * 1.6), "ff", 1.4);
  } else {
    [0.06, 0.27, 0.48, 0.69].forEach((t, i) => swag(area.x - 2 * u, y(t + (i % 2 ? 0.05 : 0)), right + 2 * u, y(t + (i % 2 ? 0 : 0.05)), 5 * u, 9, "x".repeat(i + 1), 1.8));
  }
  return (
    <g>
      {cols.map((col, i) => <Glow key={i} id={`b${i}-${uid}`} colour={col} strength={isDark(pal.base) ? 0.42 : 0.3} />)}
      {Array.from({ length: 46 }, (_, i) => <circle key={`s${i}`} cx={area.x + rng() * area.w} cy={area.y + rng() * area.h * 0.9} r={between(rng, 0.14, 0.45) * u} fill={pal.sub} opacity={between(rng, 0.25, 0.65)} />)}
      {out}
    </g>
  );
}

/* A reindeer in full leap, about 100 wide, facing right, its back at y 0. */
const REINDEER = "M8,2 C20,-4 42,-2 54,-4 C60,-8 63,-16 67,-23 C66,-28 70,-32 76,-31 L87,-25 C90,-23 89,-19 85,-19 L77,-19 C74,-12 73,-3 70,4 C70,8 74,11 82,10 L94,15 L92,18 L80,16 C72,17 66,14 62,11 L76,25 L88,24 L88,27 L74,29 L55,13 C42,15 30,13 24,12 L10,20 L-8,17 L-9,20 L-12,16 L8,14 L12,10 L0,28 L-16,34 L-17,31 L-4,24 L4,10 C2,8 3,4 8,2 Z";
const ANTLERS = "M70,-30 C68,-38 60,-40 56,-48 M66,-38 C62,-38 58,-38 54,-40 M62,-43 C64,-47 64,-50 63,-54 M73,-31 C74,-39 70,-44 72,-53 M72,-41 C77,-43 79,-47 80,-51";

/** Santa's sleigh and reindeer crossing the moon above snowy firs. */
function sleigh(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const dark = isDark(pal.base), whole = c.mask === "none";
  const k = Math.min(u, area.w / 100, area.h / 100);
  const foot = area.y + area.h, right = area.x + area.w;
  const gold = tone(pal, "#f7d488"), sky = mix(pal.base, "#000000", dark ? 0.55 : 0.72);
  const snow = [0.3, 0.17].map((t) => mix(pal.base, dark ? "#ffffff" : "#b9828a", t));
  const mx = whole ? right - Math.max(17 * k, area.w * 0.13) : area.x + area.w * 0.62, my = area.y + area.h * (whole ? 0.13 : 0.33), mr = (whole ? 11 : 23) * k;
  const s = (whole ? 0.076 : 0.2) * k;
  const deer = (x: number, y: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y})`}>
      <path d={REINDEER} fill={sky} />
      <path d={ANTLERS} fill="none" stroke={sky} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
  const ridge = (base: number, a: number, p: number) => (x: number) => foot - base * u + Math.sin(((x - area.x) / area.w) * Math.PI * 2.4 + p) * a * u;
  const hills = [ridge(19, 2.4, 0.4), ridge(11.5, 1.6, 3.2)];
  const land = (r: (x: number) => number) => `M${f(area.x)},${f(foot)} ${Array.from({ length: 25 }, (_, i) => { const x = area.x + (area.w * i) / 24; return `L${f(x)},${f(r(x))}`; }).join(" ")} L${f(right)},${f(foot)} Z`;
  const pine = (x: number, y: number, h: number, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) scale(${(h / 60).toFixed(3)})`}>
      {[[-30, 0, 19], [-45, -17, 15], [-60, -34, 11]].map(([t, b, w]) => <path key={t} d={`M0,${t} L${w},${b} Q0,${b + 5} ${-w},${b} Z`} fill={mix(sky, pal.base, 0.25)} />)}
    </g>
  );
  const firs = (whole ? [0.02, 0.07, 0.125, 0.19, 0.93, 0.975] : [0.08, 0.17, 0.3, 0.7, 0.82, 0.93]).map((t, i) => { const x = area.x + area.w * t; return pine(x, hills[0](x) + 1.5 * u, between(rng, 13, 24) * u, `p${i}`); });
  return (
    <g>
      <Glow id={`moon-${uid}`} colour={gold} strength={0.5} />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={area.x + rng() * area.w} cy={area.y + rng() * area.h * 0.72} r={between(rng, 0.12, 0.42) * u} fill={gold} opacity={between(rng, 0.35, 0.9)} />)}
      <circle cx={mx} cy={my} r={mr * 1.7} fill={`url(#moon-${uid})`} />
      <circle cx={mx} cy={my} r={mr} fill={gold} />
      {[[-0.35, -0.3, 0.17], [0.3, 0.42, 0.13], [0.42, -0.25, 0.09]].map(([dx, dy, r]) => <circle key={dx} cx={mx + dx * mr} cy={my + dy * mr} r={r * mr} fill="#000" opacity={0.06} />)}
      <g transform={`translate(${f(mx)} ${f(my)}) rotate(-9) scale(${s.toFixed(4)}) translate(22 0)`}>
        {deer(75, -16, "a")}
        {deer(-35, -4, "b")}
        <path d="M-118,14 C-80,6 -60,2 -25,2 M-28,-2 C20,-6 50,-10 85,-12" fill="none" stroke={sky} strokeWidth={2} />
        <g transform="translate(-190 6)" fill={sky}>
          <path d="M-14,-30 C-6,-34 0,-26 2,-14 C6,-2 20,0 36,-2 C46,-4 50,-18 62,-20 C70,-20 72,-12 66,-10 C62,8 56,20 42,22 L8,22 C-6,20 -12,4 -14,-30 Z" />
          <path d="M-12,34 H60 C74,34 80,24 74,16 M6,22 V34 M42,22 V34" fill="none" stroke={sky} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M-10,-14 C-26,-30 -20,-56 0,-54 C16,-52 18,-28 8,-8 Z" />
          <path d="M16,0 C12,-20 18,-34 30,-35 C42,-34 46,-18 44,0 Z" />
          <circle cx={31} cy={-41} r={8} />
          <path d="M22,-44 C24,-56 34,-58 42,-52 L16,-44 C10,-44 8,-48 10,-50 C14,-56 26,-60 34,-56 L40,-44 Z" />
          <path d="M38,-26 L60,-22 L60,-18 L38,-18 Z" />
        </g>
      </g>
      <path d={land(hills[0])} fill={snow[0]} />
      {firs}
      <path d={land(hills[1])} fill={snow[1]} />
    </g>
  );
}

/** Poinsettias (white on a red card), fir and gold baubles in two opposite corners. */
function poinsettia(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const fir = tones(pal, FIR), onRed = redCard(pal), gold = tone(pal, GOLD);
  const [outer, inner, vein] = onRed ? ["#fbeedd", "#fffaf1", "#d9a9a0"] : [mix(reds(pal), "#000000", 0.12), mix(reds(pal), "#ffffff", 0.1), mix(reds(pal), "#000000", 0.35)];
  const PETAL = "M0,0 C-13,-12 -15,-28 0,-50 C15,-28 13,-12 0,0 Z";
  const flower = (x: number, y: number, r: number, key: string) => {
    const t = between(rng, 0, 60);
    return (
      <g key={key} transform={`translate(${f(x)} ${f(y)}) rotate(${f(t)}) scale(${(r / 50).toFixed(3)})`}>
        {[30, 102, 174, 246, 318].map((a) => <path key={`l${a}`} d={PETAL} fill={fir[1]} stroke={fir[0]} strokeWidth={0.8} transform={`rotate(${a}) scale(1.12)`} />)}
        {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a})`}><path d={PETAL} fill={outer} stroke={vein} strokeWidth={0.7} /><path d="M0,-6 V-42 M0,-18 L-6,-26 M0,-18 L6,-26 M0,-28 L-4,-34 M0,-28 L4,-34" stroke={vein} strokeWidth={0.7} fill="none" opacity={0.7} /></g>)}
        {[30, 90, 150, 210, 270, 330].map((a) => <g key={a} transform={`rotate(${a}) scale(.66)`}><path d={PETAL} fill={inner} stroke={vein} strokeWidth={0.9} /><path d="M0,-6 V-40" stroke={vein} strokeWidth={0.8} opacity={0.7} /></g>)}
        {[[0, 0], [5, 2], [-4, 4], [-3, -5], [4, -4]].map(([bx, by]) => <circle key={`${bx}${by}`} cx={bx} cy={by} r={3} fill={gold} stroke="#8a5a14" strokeWidth={0.5} />)}
      </g>
    );
  };
  const corner = (key: string) => (
    <g>
      {[[0, 4, 44, 2], [0, 0, 40, 22], [2, 0, 44, 88], [0, 2, 38, 68], [6, 4, 34, 45], [22, 0, 26, 12], [0, 24, 24, 78]].map(([x, y, len, t], i) => <Twig key={i} x={x * k} y={y * k} size={len * k} turn={t + between(rng, -4, 4)} colours={fir} rng={rng} />)}
      <Bauble x={35 * k} y={7 * k} r={2.8 * k} fill={gold} trim={onRed ? CREAM : "#fff3d0"} style={1} />
      <Bauble x={7 * k} y={36 * k} r={2.8 * k} fill={gold} trim={onRed ? CREAM : "#fff3d0"} style={2} />
      {flower(24.5 * k, 6 * k, 8 * k, `${key}2`)}
      {flower(5 * k, 24 * k, 8.6 * k, `${key}3`)}
      {flower(11 * k, 10 * k, 13 * k, `${key}1`)}
    </g>
  );
  const right = area.x + area.w, foot = area.y + area.h;
  return (
    <g>
      {Array.from({ length: 40 }, (_, i) => {
        const side = i % 2, x = side ? area.x + between(rng, 0, 0.16) * area.w : right - between(rng, 0, 0.16) * area.w;
        return <circle key={i} cx={x} cy={area.y + rng() * area.h * 0.9} r={between(rng, 0.2, 0.65) * k} fill={gold} opacity={between(rng, 0.4, 0.9)} />;
      })}
      {/* top right and lower left: a greeting's sign-off is written lower right */}
      <g transform={`translate(${f(right)} ${f(area.y)}) scale(-.7 .7)`}>{corner("a")}</g>
      {/* raised, so the footer under it stays readable */}
      <g transform={`translate(${f(area.x)} ${f(foot - 13 * k)}) scale(.7 -.7)`}>{corner("b")}</g>
    </g>
  );
}

const red = { ...theme, palette: "christmas-red", keywords: [...theme.keywords, "red"] };
const defs: BackgroundDef[] = [
  { id: "christmas-gift", name: "Gift wrap", hint: "Red paper, gold ribbon and bow", render: wrap, ...red, frames: true, keywords: [...red.keywords, "present", "bow", "ribbon"] },
  { id: "christmas-canes", name: "Candy canes", hint: "Canes, holly and mints, clear middle", render: canes, ...red, frames: true, keywords: [...red.keywords, "sweets", "holly"] },
  { id: "christmas-knit", name: "Christmas jumper", hint: "Knitted reindeer and firs, clear middle", render: knit, ...red, frames: true, palette: "berry-snow", keywords: [...red.keywords, "sweater", "nordic", "reindeer"] },
  { id: "christmas-sleigh", name: "Santa's sleigh", hint: "Reindeer crossing the moon", render: sleigh, ...red, dense: false, keywords: [...red.keywords, "santa", "reindeer", "moon"] },
  { id: "christmas-lights", name: "Fairy lights", hint: "Glowing strings of bulbs", render: lights, ...red, dense: false, keywords: [...red.keywords, "bulbs"] },
  { id: "christmas-poinsettia", name: "Poinsettia", hint: "Festive flowers in two corners", render: poinsettia, ...red, frames: true, keywords: [...red.keywords, "flowers"] },
];
export default defs;
