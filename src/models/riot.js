// Strength Shop Riot MRR 75 (configuration Compact) : montants 75 × 75 × 3 mm, perçage Westside 25 mm,
// traverses de 725 mm, pieds courts devant et derrière, traverse à plaque à l'avant, barre de traction multiprises
// à l'arrière, bar holders et box safeties. Encombrement 128,5 × 163 × 210 cm (pieds compris).
import * as THREE from 'three';
import { M, CHROME, DARK, bx, cy, beam, barbell } from '../kit.js';

export const RIOT = { p: 0.075, inner: 0.725 };
export function riotFrame(it) {
  const p = RIOT.p, cageD = Math.min(RIOT.inner + 2 * p, it.d - 0.1);
  return { p, cageD, zf: cageD / 2 - p / 2, zb: -cageD / 2 + p / 2, xs: [-it.w / 2 + p / 2, it.w / 2 - p / 2] };
}
export function buildRiot(it) {
  const g = new THREE.Group(), { w, d, h } = it, fr = M(it.color, 0.42, 0.35), dk = DARK(), ch = CHROME();
  const { p, cageD, zf, zb, xs } = riotFrame(it);
  const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 0.004), M('#0b0b0c', 0.9), xs.length * 2 * 2 * 80);
  let n = 0; const m4 = new THREE.Matrix4();
  for (const x of xs) {
    for (const z of [zb, zf]) {
      g.add(bx(p, h, p, fr, x, h / 2, z));
      // perçages : Westside (25 mm) dans la zone de réglage, 50 mm ailleurs, sur les faces avant et arrière
      let y = 0.3, k = 0;
      while (y < h - 0.12 && k < 80) {
        for (const face of [-1, 1]) { m4.makeTranslation(x, y, z + face * (p / 2 + 0.002)); holes.setMatrixAt(n++, m4); }
        y += y > 0.55 && y < 1.6 ? 0.025 : 0.05; k++;
      }
    }
    // pieds courts devant et derrière
    g.add(bx(0.09, 0.05, d, fr, x, 0.025, 0));
    for (const s of [-1, 1]) g.add(bx(0.11, 0.012, 0.16, dk, x, 0.006, s * (d / 2 - 0.08)));
    // traverse latérale haute
    g.add(bx(p, p, cageD, fr, x, h - p / 2, 0));
    // bar holders sur les montants avant, tournés vers l'intérieur de la cage
    g.add(bx(0.06, 0.12, 0.11, fr, x, 1.4, zf - 0.07));
    g.add(bx(0.05, 0.035, 0.035, M('#c8202a', 0.6), x, 1.37, zf - 0.12));
    // box safeties à l'intérieur
    g.add(bx(0.06, 0.08, RIOT.inner + 0.25, fr, x - Math.sign(x) * 0.075, 0.68, 0));
  }
  holes.count = n; holes.castShadow = false; g.add(holes);
  // traverse à plaque à l'avant, traverse simple et barre de traction multiprises à l'arrière
  g.add(bx(w - 2 * p, 0.16, 0.05, fr, 0, h - 0.1, zf));
  g.add(bx(0.3, 0.035, 0.003, M('#c9ccd1', 0.5, 0.3), w * 0.12, h - 0.1, zf + 0.027));
  g.add(bx(w, p, p, fr, 0, h - p / 2, zb));
  g.add(cy(0.016, w - 0.1, ch, 'x', 0, h - 0.14, zb - 0.1, 14));
  for (const k of [0.3, 0.7]) g.add(beam([-w / 2 + w * k, h - 0.14, zb - 0.1], [-w / 2 + w * k + (k < 0.5 ? -0.08 : 0.08), h - 0.26, zb - 0.24], 0.016, ch));
  for (const x of xs) g.add(bx(0.05, 0.05, 0.16, fr, x, h - 0.14, zb - 0.06));
  // barre posée sur les bar holders, à l'intérieur de la cage
  const bb = barbell([20, 10]); bb.position.set(0, 1.465, zf - 0.085); g.add(bb);
  return g;
}
