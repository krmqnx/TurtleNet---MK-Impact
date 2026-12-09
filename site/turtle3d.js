// TurtleNet pod, built from separate parts so it can come apart on scroll.
// Proportions and colours follow the approved concept render (teal hex shell, cream hull, graphite flippers, orange thrusters).
import * as THREE from 'three';

const C = { teal: 0x14958c, tealDeep: 0x0d6f69, cream: 0xefe7d6, graphite: 0x30343a, black: 0x15171a, orange: 0xff6a2b, ti: 0xb9c0c8, cyan: 0x4ff7ff, violet: 0x7b4dff };

function hexTexture() {
  const W = 2048, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W * .55);
  grd.addColorStop(0, '#169d92'); grd.addColorStop(.7, '#0f8379'); grd.addColorStop(1, '#0a615b');
  g.fillStyle = grd; g.fillRect(0, 0, W, W);
  // large panels like the render: one centre hex ring, then outer panels
  const R = W * .155, cx = W / 2, cy = W / 2;
  g.strokeStyle = '#f3ecdc'; g.lineWidth = 18; g.lineJoin = 'round';
  const hex = (x, y, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } g.closePath(); g.stroke(); };
  hex(cx, cy, R);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hex(cx + Math.cos(a) * R * 1.75, cy + Math.sin(a) * R * 1.75, R); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.PI / 12; const r0 = R * 2.6, r1 = W * .6; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
  // rivets
  g.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * W * .44, cy + Math.sin(a) * W * .44, 7, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function planarUV(geo, sx, sz) { // top-down projection so hex panels read like the render's top view
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / sx * .5 + .5, p.getZ(i) / sz * .5 + .5);
  uv.needsUpdate = true;
}

export function buildTurtle() {
  const M = {
    shell: new THREE.MeshPhysicalMaterial({ map: hexTexture(), roughness: .32, clearcoat: 1, clearcoatRoughness: .18 }),
    cream: new THREE.MeshPhysicalMaterial({ color: C.cream, roughness: .45, clearcoat: .5, clearcoatRoughness: .3 }),
    teal: new THREE.MeshPhysicalMaterial({ color: C.teal, roughness: .3, clearcoat: 1 }),
    graphite: new THREE.MeshStandardMaterial({ color: C.graphite, roughness: .85 }),
    black: new THREE.MeshStandardMaterial({ color: C.black, roughness: .4, metalness: .2 }),
    orange: new THREE.MeshStandardMaterial({ color: C.orange, roughness: .45 }),
    ti: new THREE.MeshStandardMaterial({ color: C.ti, roughness: .28, metalness: .95 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: .35, metalness: .9 }),
    cyan: new THREE.MeshStandardMaterial({ color: C.cyan, emissive: C.cyan, emissiveIntensity: 2.2 }),
    violet: new THREE.MeshStandardMaterial({ color: 0x2a1a55, emissive: C.violet, emissiveIntensity: 1.4, roughness: .2 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x0f6b3c, roughness: .6 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .5 }),
    cell: new THREE.MeshStandardMaterial({ color: 0x1f6fd6, roughness: .35, metalness: .3 }),
    eye: new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: .05, clearcoat: 1 }),
  };
  const root = new THREE.Group();
  const parts = {};
  const part = (name, home, dir) => { const g = new THREE.Group(); g.position.copy(home); g.userData = { home: home.clone(), dir: dir.clone() }; root.add(g); parts[name] = g; return g; };
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- hull (stays put)
  const hull = part('hull', V(0, 0, 0), V(0, 0, 0));
  const lower = new THREE.SphereGeometry(1, 72, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); lower.scale(1.0, .30, .80);
  add(hull, lower, M.cream);
  const band = new THREE.CylinderGeometry(1, 1, .07, 96, 1, true); band.scale(1.02, 1, .82); add(hull, band, M.cream, 0, .02, 0);
  const rim = new THREE.TorusGeometry(1, .026, 12, 128); rim.rotateX(Math.PI / 2); rim.scale(1.0, 1, .8); add(hull, rim, M.cream, 0, .06, 0);

  // ---- shell with grilles, hydrophones, antenna
  const shell = part('shell', V(0, .06, 0), V(0, 1, 0));
  const dome = new THREE.SphereGeometry(1, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2); planarUV(dome, 1, 1); dome.scale(.98, .44, .78);
  add(shell, dome, M.shell);
  const domeY = (x, z) => .44 * Math.sqrt(Math.max(0, 1 - (x / .98) ** 2 - (z / .78) ** 2));
  [.36, -.36].forEach(x => {
    const y = domeY(x, 0), tilt = -Math.atan2(x / (.98 * .98), y / (.44 * .44));
    const g = new THREE.Group(); g.position.set(x, y + .004, 0); g.rotation.z = tilt; shell.add(g);
    add(g, new THREE.CylinderGeometry(.15, .15, .03, 40), M.black);
    add(g, new THREE.TorusGeometry(.15, .018, 10, 40).rotateX(Math.PI / 2), M.steel, 0, .017, 0);
    for (let i = 0; i < 10; i++) { const s = add(g, new THREE.BoxGeometry(.27, .012, .012), M.steel, 0, .02, 0); s.rotation.y = i / 10 * Math.PI; }
    add(g, new THREE.CylinderGeometry(.035, .035, .03, 20), M.steel, 0, .025, 0);
  });
  [.22, -.22].forEach(z => { const y = domeY(.56, z);
    add(shell, new THREE.CylinderGeometry(.03, .04, .14, 16), M.black, .56, y + .06, z);
    add(shell, new THREE.SphereGeometry(.065, 24, 16), M.black, .56, y + .15, z); });
  const ay = domeY(-.62, 0);
  add(shell, new THREE.CylinderGeometry(.03, .045, .26, 16), M.black, -.62, ay + .12, 0);
  const tip = add(shell, new THREE.SphereGeometry(.045, 20, 14), M.cyan, -.62, ay + .27, 0);
  shell.userData.tip = tip;

  // ---- internals: titanium capsule, battery, electronics (revealed when the shell lifts)
  const core = part('core', V(0, .05, 0), V(0, .42, 0));
  const cap = new THREE.CylinderGeometry(.16, .16, .95, 40); cap.rotateZ(Math.PI / 2); add(core, cap, M.ti, 0, .06, 0);
  [-.48, .48].forEach(x => add(core, new THREE.SphereGeometry(.16, 32, 16), M.ti, x, .06, 0).scale.set(.35, 1, 1));
  const board = add(core, new THREE.BoxGeometry(.62, .02, .26), M.pcb, .08, .24, 0);
  [[-.15, -.06], [.05, .05], [.2, -.05], [.28, .07], [-.02, -.07]].forEach(([x, z], i) => add(core, new THREE.BoxGeometry(i ? .07 : .12, .03, i ? .07 : .12), M.chip, .08 + x, .265, z));
  for (let i = 0; i < 4; i++) add(core, new THREE.CylinderGeometry(.045, .045, .2, 20), M.cell, -.32 + (i % 2) * .1, .23, i < 2 ? -.06 : .06);
  // ---- head
  const head = part('head', V(1.0, .06, 0), V(1, .15, 0));
  const neck = new THREE.CylinderGeometry(.13, .17, .3, 32); neck.rotateZ(Math.PI / 2); add(head, neck, M.cream, .05, 0, 0);
  const skull = new THREE.SphereGeometry(1, 48, 32); skull.scale(.29, .175, .2); add(head, skull, M.cream, .27, .03, 0);
  const cap2 = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * .3); cap2.scale(.295, .18, .205); add(head, cap2, M.teal, .27, .036, 0);
  [.17, -.17].forEach(z => add(head, new THREE.SphereGeometry(.045, 24, 16), M.eye, .38, .08, z * .92));
  // ---- nose oil sensor (UV + refractive index window)
  const nose = part('nose', V(1.53, -.03, 0), V(1, -.25, 0));
  add(nose, new THREE.BoxGeometry(.03, .045, .09), M.violet, 0, 0, 0);
  add(nose, new THREE.BoxGeometry(.03, .06, .11), M.black, -.015, 0, 0);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.18, .9, 32, 1, true), new THREE.MeshBasicMaterial({ color: C.violet, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.rotation.z = Math.PI / 2; beam.position.x = .47; nose.add(beam); nose.userData.beam = beam;

  // ---- flippers
  const fl = (len, wid) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(len * .3, wid, len * .8, wid * .8, len, wid * .15); s.bezierCurveTo(len * .85, -wid * .25, len * .3, -wid * .35, 0, -wid * .2); const g = new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 24 }); g.rotateX(Math.PI / 2); return g; };
  const flipper = (name, x, z, len, wid, yaw, dir) => { const g = part(name, V(x, -.02, z), dir); const m = add(g, fl(len, wid), M.graphite); m.rotation.y = yaw; m.rotation.x = z > 0 ? -.12 : .12; add(g, new THREE.SphereGeometry(.07, 20, 14), M.black); return g; };
  flipper('flFL', .48, .62, 1.0, .32, -2.25, V(.2, 0, 1)); flipper('flFR', .48, -.62, 1.0, .32, 2.25, V(.2, 0, -1));
  flipper('flBL', -.62, .5, .55, .22, -2.6, V(-.3, 0, 1)); flipper('flBR', -.62, -.5, .55, .22, 2.6, V(-.3, 0, -1));
  parts.flFR.children[0].scale.z = -1; parts.flBR.children[0].scale.z = -1;

  // ---- rear ducted thrusters
  const props = [];
  [.36, -.36].forEach((z, i) => {
    const g = part(i ? 'thrR' : 'thrL', V(-.9, -.08, z), V(-1, 0, z > 0 ? .5 : -.5));
    const duct = new THREE.CylinderGeometry(.13, .13, .2, 40, 1, true); duct.rotateZ(Math.PI / 2); add(g, duct, new THREE.MeshStandardMaterial({ color: C.graphite, roughness: .6, side: THREE.DoubleSide }));
    add(g, new THREE.TorusGeometry(.13, .02, 10, 40).rotateY(Math.PI / 2), M.black, -.1, 0, 0);
    const p = new THREE.Group(); p.position.x = -.02; g.add(p); props.push(p);
    for (let b = 0; b < 6; b++) { const bl = add(p, new THREE.BoxGeometry(.02, .1, .045), M.orange, 0, 0, 0); bl.position.set(0, Math.cos(b * Math.PI / 3) * .055, Math.sin(b * Math.PI / 3) * .055); bl.rotation.x = b * Math.PI / 3; bl.rotation.y = .5; }
    add(p, new THREE.SphereGeometry(.03, 16, 10), M.orange);
    add(g, new THREE.BoxGeometry(.18, .04, .05), M.black, .12, .09, 0);
  });
  root.userData.props = props;

  // ---- tether
  const teth = part('tether', V(-.8, .3, 0), V(-1, .6, 0));
  const col = new THREE.CylinderGeometry(.07, .07, .14, 24); col.rotateZ(.9); add(teth, col, M.orange);
  for (let i = 0; i < 3; i++) add(teth, new THREE.TorusGeometry(.072, .012, 8, 24).rotateY(Math.PI / 2).rotateZ(.9), M.orange, -.03 + i * .03 * Math.cos(.9), -.03 + i * .03 * Math.sin(.9) * -1, 0);
  const curve = new THREE.CatmullRomCurve3([V(-.05, .04, 0), V(-.35, .25, 0), V(-.8, .38, .05), V(-1.4, .55, .1)]);
  add(teth, new THREE.TubeGeometry(curve, 40, .035, 12), M.black);

  // ---- belly: probe bay, sonar, skids
  const probes = part('probes', V(.15, -.27, 0), V(0, -1, 0));
  add(probes, new THREE.BoxGeometry(.5, .05, .26), M.black, 0, 0, 0);
  const ringCols = [0xffc83d, 0xff6a52, 0x16c2b0, 0x1f6fd6, 0xffffff, 0x8bd450];
  for (let i = 0; i < 6; i++) { const x = -.2 + i * .08; add(probes, new THREE.CylinderGeometry(.022, .022, .14, 16), M.steel, x, -.08, 0);
    add(probes, new THREE.CylinderGeometry(.025, .025, .02, 16), new THREE.MeshStandardMaterial({ color: ringCols[i], roughness: .4 }), x, -.1, 0); }
  probes.userData.ringCols = ringCols;
  const sonar = part('sonar', V(-.35, -.27, 0), V(0, -1, 0));
  add(sonar, new THREE.CylinderGeometry(.11, .13, .05, 40), M.black);
  add(sonar, new THREE.CylinderGeometry(.08, .08, .02, 40), M.steel, 0, -.03, 0);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.8, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.y = -.95; sonar.add(cone); sonar.userData.cone = cone;
  const skid = part('skid', V(0, -.36, 0), V(0, -.7, 0));
  [.26, -.26].forEach(z => { const c = new THREE.CatmullRomCurve3([V(.55, .06, z), V(.4, -.02, z), V(-.45, -.02, z), V(-.6, .06, z)]); add(skid, new THREE.TubeGeometry(c, 30, .02, 10), M.black);
    [.35, -.35].forEach(x => add(skid, new THREE.CylinderGeometry(.014, .014, .1, 8), M.black, x, .04, z)); });

  return { root, parts, M };
}
