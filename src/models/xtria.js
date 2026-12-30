// Atletica Xtria (station à poulie vis-à-vis, 226 ou 206 cm) : cadre en V à 45°, colonne de poids de 125 kg dans
// la pointe (à caler dans un angle), montants R7 noirs 70 × 70, colonnes inox à poulies réglables (18 positions),
// barre de traction multiprise et banc de rowing amovible.
// Encombrement officiel : 244 cm de large, 124 cm de profondeur, 205 cm avec le banc (+81 cm).
import * as THREE from 'three';
import { M, CHROME, DARK, mesh, bx, rb, cy, beam, slab } from '../kit.js';
import { liftGroup } from './atletica.js';

export const XTRIA = { w: 2.44, d: 1.24, bench: 0.81 };
const benchOn = (it) => !(it.opts && it.opts.banc === false);
// Profondeur du cadre seul, et facteurs d'échelle si l'on a modifié les cotes.
export function xtriaFrame(it) {
  const bench = benchOn(it) ? XTRIA.bench : 0, fd = Math.max(0.6, it.d - bench);
  return { bench, fd, back: -it.d / 2, k: fd / XTRIA.d, kw: it.w / XTRIA.w };
}
// Emprise au sol : V dont la pointe (colonne de poids) va dans l'angle, plus le banc devant s'il est monté.
export function xtriaPoly(it, pad = null) {
  const { fd, back, k, kw, bench } = xtriaFrame(it), X = (u) => u * kw, Z = (t) => back + t * k;
  const s = pad?.s || 0, hw = X(1.22), zf = back + fd, side = Z(1.1);
  if (pad) {
    const front = Math.max(zf + (pad.f || 0), back + it.d + (bench ? 0.3 : 0));
    return [[X(-0.12), back], [X(0.12), back], [hw + s, side], [hw + s, front], [-hw - s, front], [-hw - s, side]];
  }
  const pts = [[X(-0.12), back], [X(0.12), back], [hw, side], [hw, zf]];
  if (bench) pts.push([0.24, zf], [0.24, back + it.d], [-0.24, back + it.d], [-0.24, zf]);
  pts.push([-hw, zf], [-hw, side]);
  return pts;
}

export function buildXtria(it) {
  const g = new THREE.Group(), { w, h } = it, { fd, back, k, kw, bench } = xtriaFrame(it);
  const fr = M(it.color, 0.45, 0.35), grey = M('#33363b', 0.5, 0.35), inox = M('#c9ccd1', 0.28, 0.85), ch = CHROME(), dk = DARK();
  const cable = M('#111214', 0.6), stackM = M('#1b1c1f', 0.5, 0.4), label = M('#8e949b', 0.5, 0.3), hookM = M('#b9bdc3', 0.45, 0.5);
  const pad = M('#141416', 0.75), gauge = [M('#2fa84f', 0.6), M('#f2b705', 0.6), M('#e0571f', 0.6)];
  const X = (u) => u * kw, Z = (t) => back + t * k, top = h - 0.06, beamY = top - 0.035;
  const wingRot = (sx) => -sx * Math.PI / 4;                   // pièces alignées sur les ailes à 45°

  // --- piètement en V : de la colonne de poids aux pieds extérieurs
  g.add(bx(X(0.26), 0.06, 0.12 * k, fr, 0, 0.03, Z(0.06)));
  for (const sx of [-1, 1]) {
    g.add(slab([sx * X(0.06), 0.035, Z(0.08)], [sx * X(1.14), 0.035, Z(1.14)], 0.08, 0.07, fr));
    const foot = bx(0.1, 0.06, 0.3, fr, sx * X(1.14), 0.03, Z(1.14)); foot.rotation.y = -wingRot(sx); g.add(foot);
    for (const e of [-1, 1]) {                                  // patins caoutchouc aux extrémités
      const c = bx(0.1, 0.02, 0.03, dk, sx * X(1.14) + sx * e * 0.1, 0.01, Z(1.14) + e * 0.1); c.rotation.y = -wingRot(sx); g.add(c);
    }
  }
  // longeron central jusqu'à la platine du banc, avec la poulie basse du rowing
  g.add(bx(0.07, 0.06, Z(0.78) - Z(0.2), fr, 0, 0.03, (Z(0.2) + Z(0.78)) / 2));
  g.add(bx(0.16, 0.1, 0.08, fr, 0, 0.05, Z(0.78)));
  g.add(bx(0.12, 0.12, 0.12, dk, 0, 0.12, Z(0.62)));
  g.add(cy(0.045, 0.03, dk, 'x', 0, 0.14, Z(0.68), 18));

  // --- colonne de poids 125 kg (25 plaques de 5 kg) et tour du tirage vertical
  const zT = Z(0.2), zS = Z(0.46);
  g.add(bx(0.08, top, 0.08, fr, 0, top / 2, zT));
  g.add(bx(0.06, top - 0.2, 0.06, fr, 0.2, (top - 0.2) / 2, zT));
  g.add(bx(0.34, 0.05, Math.abs(zS - zT) + 0.14, fr, 0, 0.025, (zS + zT) / 2));
  g.add(bx(0.38, 0.06, 0.14, fr, 0, top - 0.25, (zS + zT) / 2 + 0.03));
  for (const dx of [-0.07, 0.07]) g.add(cy(0.009, top - 0.4, ch, 'y', dx, (top - 0.4) / 2 + 0.06, zS, 8));
  const L = liftGroup(g);
  for (let i = 0; i < 25; i++) {
    const y = 0.11 + i * 0.026;
    (i >= 17 ? L : g).add(bx(0.25, 0.024, 0.12, stackM, 0, y, zS));
    g.add(bx(0.03, 0.02, 0.004, gauge[i < 9 ? 0 : i < 17 ? 1 : 2], 0.04 + (i % 9) * 0.004, y, zS + 0.061));
  }
  L.add(cy(0.012, 0.3, ch, 'y', 0, 0.9, zS, 8));
  L.add(bx(0.27, 0.04, 0.14, grey, 0, 0.78, zS));
  g.add(cy(0.004, top - 0.9, cable, 'y', 0, (top + 0.9) / 2, zS, 4));
  g.add(bx(0.17, 0.6, 0.005, label, 0, top - 0.7, zT + 0.043));

  // --- montants R7 noirs (70 × 70, perçage 50 mm) sur les ailes, et colonnes inox à poulies au bout
  const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.004), M('#0b0b0c', 0.9), 2 * 44);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  let n = 0;
  const pB = [X(0.64), Z(0.66)], pS = [X(1.07), Z(1.06)];
  for (const sx of [-1, 1]) {
    const rot = wingRot(sx);
    // montant noir, face perforée tournée vers l'intérieur et l'avant
    const up = bx(0.07, top, 0.07, fr, sx * pB[0], top / 2, pB[1]); up.rotation.y = rot; g.add(up);
    q.setFromEuler(new THREE.Euler(0, rot, 0));
    const nx = Math.sin(rot) * 0.037, nz = Math.cos(rot) * 0.037;
    for (let i = 0, y = 0.2; i < 44 && y < top - 0.12; i++, y += 0.05) {
      m4.compose(new THREE.Vector3(sx * pB[0] + nx, y, pB[1] + nz), q, one); holes.setMatrixAt(n++, m4);
    }
    const gus = bx(0.16, 0.18, 0.012, fr, sx * pB[0], 0.13, pB[1]); gus.rotation.y = rot; g.add(gus);
    // 3 crochets de rangement par montant
    for (const y of [0.95, 1.35, 1.75]) {
      const hk = new THREE.Group(); hk.position.set(sx * pB[0] + nx * 1.1, y, pB[1] + nz * 1.1); hk.rotation.y = rot; g.add(hk);
      hk.add(bx(0.03, 0.03, 0.09, hookM, 0, 0, 0.045));
      hk.add(bx(0.03, 0.07, 0.025, hookM, 0, 0.03, 0.09));
    }
    // colonne inox avec graduations et chariot de poulie réglable
    const col = new THREE.Group(); col.position.set(sx * pS[0], 0, pS[1]); col.rotation.y = rot; g.add(col);
    col.add(bx(0.06, top, 0.08, inox, 0, top / 2, 0));
    for (let i = 0; i < 18; i++) col.add(bx(0.012, 0.012, 0.004, dk, 0, 0.12 + i * (top - 0.3) / 17, 0.041));
    col.add(bx(0.1, 0.17, 0.12, dk, 0, 1.45, 0.02));
    col.add(cy(0.07, 0.045, dk, 'x', -sx * 0.08, 1.44, 0.08, 20));
    col.add(beam([-sx * 0.11, 1.38, 0.1], [-sx * 0.12, 1.22, 0.1], 0.004, cable, 4));
    col.add(mesh(new THREE.TorusGeometry(0.055, 0.011, 8, 18), dk, -sx * 0.12, 1.15, 0.1));
    col.add(cy(0.004, top - 0.25, cable, 'y', sx * 0.045, (top + 0.25) / 2, -0.06, 4));
    col.add(cy(0.045, 0.03, dk, 'x', 0, top + 0.02, -0.02, 18));
    // câble qui file vers la colonne de poids, sous le cadre supérieur
    g.add(beam([sx * pS[0], top - 0.08, pS[1] - 0.04], [sx * 0.05, top - 0.25, zT + 0.05], 0.004, cable, 4));
  }
  holes.count = n; holes.castShadow = true; g.add(holes);

  // --- cadre supérieur : traverse arrière sur les montants noirs, traverse avant d'une colonne inox à l'autre
  const zR = pB[1], zF = Z(1.04);
  g.add(bx(2 * X(0.8), 0.07, 0.07, fr, 0, beamY, zR));
  g.add(bx(2 * X(1.0), 0.07, 0.07, fr, 0, beamY, zF));
  g.add(slab([0, beamY, zT], [0, beamY, zR], 0.07, 0.07, fr));
  for (const sx of [-1, 1]) {
    g.add(slab([sx * X(0.8), beamY, zR], [sx * pS[0], beamY, pS[1]], 0.07, 0.07, fr));
    g.add(slab([sx * pB[0], beamY, zR], [sx * pB[0], beamY, zF], 0.06, 0.06, fr));
    g.add(bx(0.24, 0.035, 0.004, label, sx * X(0.62), beamY, zF + 0.037));
  }
  // barre de traction multiprise en avancée, au centre
  const zP = Z(1.2);
  for (const sx of [-1, 1]) {
    g.add(slab([sx * 0.22, beamY, zF], [sx * 0.22, beamY - 0.02, zP], 0.04, 0.04, dk, 0.012));
    g.add(slab([sx * 0.22, beamY - 0.02, zP], [sx * 0.55, beamY + 0.02, zP - 0.08], 0.035, 0.035, dk, 0.012));
    g.add(cy(0.016, 0.24, dk, 'z', sx * 0.1, beamY - 0.06, zP - 0.04, 10));
  }
  g.add(cy(0.017, 0.44, dk, 'x', 0, beamY - 0.02, zP, 12));
  // tirage vertical : poulie haute à l'avant et grande barre chromée suspendue
  g.add(cy(0.05, 0.03, dk, 'x', 0, beamY - 0.08, zF + 0.04, 18));
  g.add(beam([0, beamY - 0.12, zF + 0.06], [0, 1.98, zF + 0.1], 0.004, ch, 4));
  g.add(cy(0.013, 1.2, ch, 'x', 0, 1.96, zF + 0.1, 10));
  for (const sx of [-1, 1]) g.add(beam([sx * 0.6, 1.96, zF + 0.1], [sx * 0.68, 1.89, zF + 0.1], 0.013, ch, 8));

  // --- banc de rowing amovible (81 cm devant le cadre), fixé par 2 goupilles
  if (bench) {
    const zf = back + fd, zEnd = back + it.d;
    g.add(bx(0.07, 0.06, zEnd - Z(0.78), fr, 0, 0.03, (Z(0.78) + zEnd) / 2));
    g.add(bx(0.46, 0.07, 0.08, fr, 0, 0.035, zEnd - 0.05));
    for (const sx of [-1, 1]) g.add(cy(0.03, 0.012, dk, 'x', sx * 0.235, 0.035, zEnd - 0.05, 14));
    g.add(bx(0.06, 0.4, 0.06, fr, 0, 0.23, zf - 0.02));
    g.add(slab([0, 0.42, zf + 0.5], [0, 0.07, zEnd - 0.12], 0.06, 0.05, fr));
    g.add(bx(0.07, 0.05, 0.75, fr, 0, 0.42, zf + 0.3));
    g.add(rb(0.29, 0.07, 0.94, 0.025, pad, 0, 0.485, zf + 0.33));
    // repose-pieds / cale-genoux à l'arrière du banc
    g.add(bx(0.05, 0.25, 0.05, fr, 0, 0.5, zf - 0.17));
    g.add(cy(0.012, 0.46, ch, 'x', 0, 0.62, zf - 0.17, 10));
    for (const sx of [-1, 1]) g.add(cy(0.055, 0.17, pad, 'x', sx * 0.13, 0.62, zf - 0.17, 18));
    // barre de rowing posée sur le banc
    g.add(cy(0.012, 0.4, ch, 'x', 0, 0.54, zf + 0.05, 10));
  } else {
    g.add(cy(0.012, 0.4, ch, 'x', 0, 0.2, Z(0.72), 10));
  }
  return g;
}
