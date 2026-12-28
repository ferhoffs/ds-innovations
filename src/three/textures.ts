import * as THREE from "three";
import { LOGO_PATHS } from "@/lib/logo";

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return { c, g: c.getContext("2d")! };
}

/** The DS mark in white on transparent, for badges and caps. */
export function logoTexture(size = 512, scale = 0.62) {
  const { c, g } = canvas(size);
  const k = (size * scale) / 840;
  g.translate(size / 2 - 627 * k, size / 2 - 601 * k);
  g.scale(k, k);
  g.fillStyle = "#fff";
  for (const d of Object.values(LOGO_PATHS)) g.fill(new Path2D(d));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** 2x2 twill, used as colour and bump. */
export function carbonTexture(repeat = 9) {
  const { c, g } = canvas(256);
  const n = 8;
  const s = 256 / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const over = (x + y) % 4 < 2;
      const grad = over
        ? g.createLinearGradient(x * s, 0, x * s + s, 0)
        : g.createLinearGradient(0, y * s, 0, y * s + s);
      const hi = over ? "#8a8a8a" : "#4c4c4c";
      grad.addColorStop(0, "#1c1c1c");
      grad.addColorStop(0.5, hi);
      grad.addColorStop(1, "#1c1c1c");
      g.fillStyle = grad;
      g.fillRect(x * s, y * s, s, s);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
}

/** Pebbled leather grain, bump only. */
let grain: HTMLCanvasElement | undefined;
function leatherGrain() {
  if (grain) return grain;
  const { c, g } = canvas(256);
  g.fillStyle = "#777";
  g.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1300; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 3 + rnd() * 5;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const v = 120 + rnd() * 100;
    grad.addColorStop(0, `rgba(${v},${v},${v},.8)`);
    grad.addColorStop(0.7, `rgba(${v * 0.7},${v * 0.7},${v * 0.7},.5)`);
    grad.addColorStop(1, "rgba(30,30,30,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  return (grain = c);
}

export function leatherTexture(rx: number, ry: number) {
  const t = new THREE.CanvasTexture(leatherGrain());
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
}
