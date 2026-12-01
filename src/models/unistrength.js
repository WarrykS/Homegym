// Uni Strength : paire d'haltères réglables 100 % acier 4 à 36 kg (36,5 × 17,5 × 17,5 cm chacune, plaques carrées,
// vis de serrage) posées sur leur stand en acier de 56 × 56 × 73,7 cm (27 kg, 4 roulettes à frein), à hauteur de prise.
import * as THREE from 'three';
import { M, CHROME, bx, cy, slab } from '../kit.js';

function squareDumbbell(len, side, steel) {
  const g = new THREE.Group(), handle = Math.min(0.135, len * 0.37), stack = (len - handle) / 2, n = 8, t = stack / n;
  g.add(cy(0.016, handle + 0.02, CHROME(), 'z', 0, 0, 0, 12));
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) g.add(bx(side, side, t - 0.002, steel, 0, 0, s * (handle / 2 + t * (i + 0.5))));
    g.add(cy(0.022, 0.012, CHROME(), 'z', 0, 0, s * (len / 2 + 0.006), 12));
  }
  return g;
}
export function buildUniDumbbells(it) {
  const g = new THREE.Group(), { w, d, h } = it, fr = M(it.color, 0.45, 0.35), steel = M('#3b3e43', 0.45, 0.6), dk = M('#141517', 0.8);
  const len = Math.min(0.365, d - 0.06), side = Math.min(0.175, (w - 0.08) / 2, h * 0.3), trayTop = h - side - 0.005;
  // base carrée sur 4 roulettes à frein
  for (const sx of [-1, 1]) {
    g.add(bx(0.05, 0.05, d, fr, sx * (w / 2 - 0.025), 0.085, 0));
    g.add(bx(w, 0.05, 0.05, fr, 0, 0.085, sx * (d / 2 - 0.025)));
    for (const sz of [-1, 1]) {
      g.add(bx(0.04, 0.03, 0.04, fr, sx * (w / 2 - 0.04), 0.05, sz * (d / 2 - 0.04)));
      g.add(cy(0.03, 0.025, dk, 'x', sx * (w / 2 - 0.04), 0.03, sz * (d / 2 - 0.04), 16));
    }
  }
  // colonne centrale et bras vers le plateau
  g.add(bx(0.08, trayTop - 0.11, 0.08, fr, 0, (trayTop - 0.11) / 2 + 0.11, 0));
  for (const sz of [-1, 1]) g.add(slab([0, trayTop - 0.2, 0], [0, trayTop - 0.03, sz * (len / 2)], 0.05, 0.04, fr));
  // plateau à deux berceaux, haltères côte à côte (poignée d'avant en arrière)
  g.add(bx(w - 0.04, 0.025, len + 0.06, fr, 0, trayTop - 0.0125, 0));
  for (const sz of [-1, 1]) g.add(bx(w - 0.04, 0.05, 0.02, fr, 0, trayTop + 0.025, sz * (len / 2 + 0.04)));
  g.add(bx(0.02, 0.05, len + 0.06, fr, 0, trayTop + 0.025, 0));
  for (const sx of [-1, 1]) { const db = squareDumbbell(len, side, steel); db.position.set(sx * (side / 2 + 0.03), trayTop + side / 2, 0); g.add(db); }
  return g;
}
