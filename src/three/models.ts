import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { LOGO_PATHS } from "@/lib/logo";
import { carbonTexture, leatherTexture, logoTexture } from "./textures";

/**
 * Three round things, one per service: subwoofer, steering wheel, road wheel.
 * All are built around radius 1, facing +z, so they can swap places mid-spin.
 */

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

/** Lathe a [radius, depth] profile around z. */
function lathe(profile: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => V2(r, z)), segments);
  g.rotateX(Math.PI / 2);
  return g;
}

/** Flat projection of uv along z, so textures do not smear around a lathe. */
function planarUV(g: THREE.BufferGeometry, r: number) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / (2 * r) + 0.5;
    uv[i * 2 + 1] = p.getY(i) / (2 * r) + 0.5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(g, m);

/** Record how far a part travels along z in the exploded view. */
function part<T extends THREE.Object3D>(o: T, ex: number) {
  o.userData.ex = ex;
  o.userData.z = o.position.z;
  return o;
}
export function explode(root: THREE.Object3D, amount: number) {
  root.traverse((o) => {
    if (o.userData.ex !== undefined) o.position.z = o.userData.z + o.userData.ex * amount;
  });
}

export function makeMaterials() {
  const P = (o: THREE.MeshPhysicalMaterialParameters) =>
    new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...o });
  return {
    gloss: P({ color: "#08080a", metalness: 0.6, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
    satin: P({ color: "#1b1b1f", metalness: 0.95, roughness: 0.34 }),
    steel: P({ color: "#b9bcc4", metalness: 1, roughness: 0.2 }),
    rim: P({ color: "#3c3d43", metalness: 1, roughness: 0.27, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
    copper: P({ color: "#ff8a4a", metalness: 1, roughness: 0.25 }),
    machined: P({ color: "#e4e5ea", metalness: 1, roughness: 0.16 }),
    carbon: P({ color: "#55565c", map: carbonTexture(14), metalness: 0.5, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.06 }),
    brushed: P({ color: "#6d6f76", metalness: 1, roughness: 0.36 }),
    rubber: P({ color: "#0b0b0c", metalness: 0, roughness: 0.62, sheen: 0.3, sheenRoughness: 0.5 }),
    tyre: P({ color: "#0c0c0d", metalness: 0, roughness: 0.78 }),
    molten: new THREE.MeshBasicMaterial({ color: "#ff4a12", toneMapped: false }),
    caliper: P({ color: "#e01800", metalness: 0.2, roughness: 0.3, clearcoat: 1 }),
  };
}
export type Materials = ReturnType<typeof makeMaterials>;

function badge(radius: number, z: number) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#fff", map: logoTexture(), transparent: true, metalness: 0.7, roughness: 0.25,
    emissive: "#ffffff", emissiveMap: logoTexture(), emissiveIntensity: 0.25,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const b = mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), m);
  b.position.z = z;
  b.userData.decal = true;
  return b;
}

export function buildSub(m: Materials) {
  const g = new THREE.Group();
  const face = new THREE.Group();
  const bolts = new THREE.Group();
  const basket = new THREE.Group();
  const motor = new THREE.Group();

  face.add(mesh(lathe([[0.9, -0.1], [0.985, -0.1], [1, -0.085], [1, 0.03], [0.985, 0.05], [0.95, 0.06], [0.885, 0.06], [0.87, 0.045], [0.868, 0]], 160), m.satin));
  // Machined groove that carries the light ring
  const ring = mesh(new THREE.TorusGeometry(0.876, 0.0075, 12, 200), m.molten);
  ring.position.z = 0.062;
  face.add(ring);
  // Inner light: glows out from under the surround
  const halo = mesh(new THREE.TorusGeometry(0.676, 0.006, 10, 200), m.molten);
  halo.position.z = 0.034;

  const boltG = new THREE.CylinderGeometry(0.026, 0.03, 0.03, 24).rotateX(Math.PI / 2);
  const socketG = new THREE.CylinderGeometry(0.013, 0.013, 0.032, 6).rotateX(Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.13;
    const b = mesh(boltG, m.steel);
    b.position.set(Math.cos(a) * 0.94, Math.sin(a) * 0.94, 0.066);
    const s = mesh(socketG, m.rubber);
    s.position.copy(b.position).setZ(0.068);
    bolts.add(b, s);
  }

  // Everything that moves with the bass
  const cone = new THREE.Group();
  cone.name = "cone";
  const roll: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const t = Math.PI * (i / 28);
    roll.push([0.768 + Math.cos(t) * 0.1, 0.015 + Math.sin(t) * 0.1]);
  }
  const surround = new THREE.Group();
  surround.add(mesh(lathe(roll, 160), m.rubber), halo);
  surround.add(mesh(lathe([[0.7, 0.012], [0.672, 0.03], [0.655, 0.026], [0.65, 0.012]], 160), m.brushed));
  const weave = carbonTexture(6);
  const carbon = new THREE.MeshPhysicalMaterial({
    color: "#9a9aa2", map: weave, bumpMap: weave, bumpScale: 0.6, metalness: 0.55, roughness: 0.38,
    clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide,
  });
  const prof: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    prof.push([0.652 - t * 0.36, 0.014 - Math.sin((t * Math.PI) / 2) * 0.17]);
  }
  const body = new THREE.Group();
  body.add(mesh(planarUV(lathe(prof, 160), 0.7), carbon));
  const cap = new THREE.Group();
  const dome: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * (Math.PI / 2);
    dome.push([Math.cos(t) * 0.3 + 1e-4, -0.155 + Math.sin(t) * 0.13]);
  }
  cap.add(mesh(lathe(dome, 128), m.gloss));
  cap.add(mesh(lathe([[0.32, -0.15], [0.312, -0.13], [0.298, -0.13], [0.294, -0.15]], 128), m.steel));
  // Badge bent onto the dome
  const b = badge(0.2, 0);
  const pg = new THREE.PlaneGeometry(0.36, 0.36, 24, 24);
  const pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const r = Math.hypot(pp.getX(i), pp.getY(i));
    pp.setZ(i, -0.155 + 0.13 * Math.sqrt(Math.max(0, 1 - (r / 0.3) ** 2)) + 0.003);
  }
  pg.computeVertexNormals();
  b.geometry = pg;
  cap.add(b);
  // Voice coil: only seen when the driver is opened up
  const coil = new THREE.Group();
  coil.add(mesh(lathe([[0.2, -0.16], [0.2, -0.42]], 96), m.steel));
  for (let i = 0; i < 9; i++) {
    const w = mesh(new THREE.TorusGeometry(0.205, 0.006, 8, 96), m.copper);
    w.position.z = -0.3 - i * 0.0125;
    coil.add(w);
  }
  cone.add(part(surround, 0.34), part(body, 0.72), part(cap, 1.12), part(coil, -0.3));
  g.add(cone, face, part(bolts, 0.5), part(basket, -0.5), part(motor, -1.0));

  // Basket and motor, seen as it turns
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const arm = mesh(new THREE.BoxGeometry(0.5, 0.12, 0.035), m.satin);
    arm.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, -0.26);
    arm.rotation.set(0, 0, a);
    arm.rotateY(-0.72);
    basket.add(arm);
  }
  basket.add(mesh(lathe([[0.93, -0.1], [0.95, -0.12], [0.93, -0.15], [0.88, -0.15], [0.88, -0.1]], 128), m.satin));
  basket.add(mesh(lathe([[0.5, -0.4], [0.56, -0.4], [0.56, -0.44], [0.5, -0.44]], 128), m.satin));
  motor.add(mesh(lathe([[0, -0.42], [0.5, -0.42], [0.56, -0.44], [0.58, -0.47], [0.58, -0.66], [0.55, -0.7], [0.535, -0.705], [0.53, -0.695], [0, -0.695]]), m.satin));
  motor.add(mesh(lathe([[0.4, -0.695], [0.4, -0.71], [0.385, -0.715], [0.375, -0.71], [0.375, -0.695]]), m.steel));
  const backMark = badge(0.27, -0.7);
  backMark.rotation.y = Math.PI;
  motor.add(backMark);
  const back = mesh(new THREE.TorusGeometry(0.58, 0.006, 8, 160), m.molten);
  back.position.z = -0.56;
  motor.add(back);
  return g;
}

export type RimStyle = "split" | "mesh" | "blade";

export function buildWheel(m: Materials, style: RimStyle = "split", face?: THREE.Material) {
  const root = new THREE.Group();
  const tyreG = new THREE.Group();
  // Everything inside the tyre, enlarged for a low-profile look
  const g = new THREE.Group();
  g.scale.set(1.075, 1.075, 1);
  g.name = "rim";
  const skin = face ?? m.rim;
  const W = 0.27;

  const tyre: [number, number][] = [[0.85, -W + 0.03], [0.87, -W], [0.94, -W], [0.985, -W + 0.05], [1, -W + 0.1], [1, W - 0.1], [0.985, W - 0.05], [0.955, W - 0.012], [0.92, W], [0.88, W - 0.004], [0.855, W - 0.03]];
  tyreG.add(mesh(lathe(tyre, 160), m.tyre));
  // Tread blocks
  const blockG = new THREE.BoxGeometry(0.02, 0.055, 0.12);
  const blocks = new THREE.InstancedMesh(blockG, m.tyre, 72 * 3);
  const o = new THREE.Object3D();
  for (let i = 0; i < 72; i++)
    for (let j = 0; j < 3; j++) {
      const a = ((i + j * 0.33) / 72) * Math.PI * 2;
      o.position.set(Math.cos(a) * 1.002, Math.sin(a) * 1.002, (j - 1) * 0.145);
      o.rotation.set(0, 0, a);
      o.updateMatrix();
      blocks.setMatrixAt(i * 3 + j, o.matrix);
    }
  tyreG.add(blocks);
  for (const r of [0.968]) {
    const t = mesh(new THREE.TorusGeometry(r, 0.0035, 6, 160), m.rubber);
    t.position.z = W - 0.008;
    tyreG.add(t);
  }

  g.add(mesh(lathe([[0.8, W - 0.03], [0.81, W - 0.005], [0.795, W + 0.004], [0.775, W - 0.004], [0.765, W - 0.04], [0.757, W - 0.24], [0.735, W - 0.3], [0.72, -W + 0.05], [0.77, -W + 0.01], [0.79, -W + 0.03]], 160), skin));
  const pin = mesh(new THREE.TorusGeometry(0.768, 0.005, 8, 200), m.molten);
  pin.position.z = W - 0.022;
  g.add(pin);

  const spokes = new THREE.Group();
  const ext = (s: THREE.Shape, depth: number, slope: number, z0: number) => {
    const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 4, curveSegments: 16 });
    const p = e.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + z0 + p.getX(i) * slope);
    e.computeVertexNormals();
    return e;
  };
  const poly = (pts: [number, number][]) => new THREE.Shape(pts.map(([x, y]) => V2(x, y)));
  const add = (geo: THREE.BufferGeometry, n: number, off = 0, mat: THREE.Material = skin) => {
    for (let i = 0; i < n; i++) {
      const s = mesh(geo, mat);
      s.rotation.z = (i / n) * Math.PI * 2 + off + Math.PI / 2;
      spokes.add(s);
    }
  };
  if (style === "split") {
    const s = poly([[0.08, -0.06], [0.3, -0.062], [0.722, -0.164], [0.722, 0.164], [0.3, 0.062], [0.08, 0.06]]);
    s.holes.push(new THREE.Path([V2(0.33, 0), V2(0.715, 0.112), V2(0.715, -0.112)]));
    add(ext(s, 0.05, 0.13, 0.05), 5);
    // Diamond-cut faces: a bright skin just proud of the painted spoke
    for (const d of [1, -1])
      add(ext(poly([[0.27, d * 0.012], [0.33, d * 0.024], [0.712, d * 0.126], [0.712, d * 0.15], [0.3, d * 0.046], [0.27, d * 0.044]]), 0.012, 0.13, 0.096), 5, 0, m.machined);
    // Thin secondary blade in each window
    add(ext(poly([[0.1, -0.014], [0.738, -0.02], [0.738, 0.02], [0.1, 0.014]]), 0.03, 0.12, 0.03), 5, Math.PI / 5);
  } else if (style === "mesh") {
    for (const d of [1, -1])
      add(ext(poly([[0.13, -0.022], [0.45, d * 0.1 - 0.02], [0.725, d * 0.21 - 0.024], [0.725, d * 0.21 + 0.024], [0.45, d * 0.1 + 0.02], [0.13, 0.022]]), 0.05, 0.1, 0.07), 11);
  } else {
    add(ext(poly([[0.1, -0.03], [0.4, 0.0], [0.725, 0.125], [0.725, 0.2], [0.42, 0.075], [0.1, 0.03]]), 0.05, 0.12, 0.06), 9);
  }
  g.add(spokes);

  g.add(mesh(lathe([[0, 0.12], [0.1, 0.12], [0.115, 0.135], [0.19, 0.135], [0.215, 0.12], [0.23, 0.06], [0.23, -0.05]], 96), skin));
  g.add(mesh(lathe([[0, 0.158], [0.075, 0.156], [0.088, 0.148], [0.09, 0.12]], 64), m.satin));
  g.add(badge(0.075, 0.162));
  for (const o2 of g.children.slice(-3)) {
    o2.position.z += 0.022;
    part(o2, 0.45);
  }
  const nut = new THREE.CylinderGeometry(0.02, 0.022, 0.05, 6).rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2 + Math.PI / 5;
    const n = mesh(nut, m.steel);
    n.position.set(Math.cos(a) * 0.152, Math.sin(a) * 0.152, 0.167);
    g.add(part(n, 0.62));
  }

  // Brakes stay behind the spokes
  const brakes = new THREE.Group();
  brakes.name = "brakes";
  brakes.add(mesh(lathe([[0.24, -0.04], [0.6, -0.04], [0.605, -0.05], [0.605, -0.09], [0.24, -0.09]], 128), m.brushed));
  const holeG = new THREE.CylinderGeometry(0.0105, 0.0105, 0.06, 10).rotateX(Math.PI / 2);
  const holes = new THREE.InstancedMesh(holeG, m.rubber, 24 * 3);
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 3; j++) {
      const a = ((i + j * 0.3) / 24) * Math.PI * 2;
      const r = 0.37 + j * 0.085;
      o.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.066);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      holes.setMatrixAt(i * 3 + j, o.matrix);
    }
  brakes.add(holes);
  const cs = new THREE.Shape();
  cs.absarc(0, 0, 0.67, -0.5, 0.5, false);
  cs.absarc(0, 0, 0.42, 0.44, -0.44, true);
  cs.closePath();
  const cal = mesh(new THREE.ExtrudeGeometry(cs, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 32 }), m.caliper);
  cal.position.z = -0.055;
  cal.rotation.z = 0.35;
  brakes.add(cal);
  const calMark = badge(0.105, 0.04);
  calMark.position.set(Math.cos(0.35) * 0.545, Math.sin(0.35) * 0.545, 0.038);
  calMark.rotation.z = 0.35 - Math.PI / 2;
  brakes.add(calMark);
  brakes.scale.set(1.075, 1.075, 1);
  spokes.name = "spokes";
  root.add(tyreG, part(g, 0.75), part(brakes, -0.65));
  return root;
}

export function buildSteering(m: Materials) {
  const g = new THREE.Group();
  const leather = new THREE.MeshPhysicalMaterial({
    color: "#121213", roughness: 0.5, metalness: 0, bumpMap: leatherTexture(52, 6), bumpScale: 1.1, sheen: 0.4, sheenRoughness: 0.4, side: THREE.DoubleSide,
  });
  const N = 96;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + Math.PI / 2;
    let x = Math.cos(a) * 0.93;
    let y = Math.sin(a) * 0.9;
    // Flat bottom with soft corners
    if (y < -0.56) {
      const t = (-0.56 - y) / 0.34;
      y = -0.56 - 0.15 * (1 - Math.pow(1 - Math.min(t, 1), 2.6));
      x *= 1 + 0.06 * Math.sin(Math.min(t, 1) * Math.PI);
    }
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const tube = new THREE.TubeGeometry(curve, 360, 0.078, 28, true);
  g.add(mesh(tube, leather));

  // Contrast stitching on the inner edge
  const stitchG = new THREE.CapsuleGeometry(0.0042, 0.022, 3, 6);
  const count = 190;
  const st = new THREE.InstancedMesh(stitchG, m.molten, count);
  const o = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const inn = new THREE.Vector3(-t.y, t.x, 0);
    if (inn.dot(p) > 0) inn.negate();
    p.addScaledVector(inn, 0.056).setZ(0.057);
    o.position.copy(p);
    o.quaternion.setFromUnitVectors(up, t.clone().addScaledVector(inn, i % 2 ? 0.35 : -0.35).normalize());
    o.updateMatrix();
    st.setMatrixAt(i, o.matrix);
  }
  g.add(st);

  // Twelve o'clock marker
  const top = new THREE.CatmullRomCurve3([-0.035, -0.0175, 0, 0.0175, 0.035].map((a) => new THREE.Vector3(Math.sin(a) * 0.93, Math.cos(a) * 0.9, 0)));
  g.add(mesh(new THREE.TubeGeometry(top, 12, 0.0805, 28), m.caliper));

  const E = (s: THREE.Shape, depth: number, bevel = 0.02) =>
    new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
  for (const d of [1, -1]) {
    const s = new THREE.Shape();
    s.moveTo(d * 0.28, 0.14);
    s.bezierCurveTo(d * 0.45, 0.13, d * 0.6, 0.11, d * 0.9, 0.12);
    s.lineTo(d * 0.9, -0.1);
    s.bezierCurveTo(d * 0.7, -0.1, d * 0.55, -0.2, d * 0.28, -0.26);
    s.closePath();
    const sp = mesh(planarUV(E(s, 0.03), 1), m.carbon);
    sp.position.z = -0.045;
    g.add(sp);
    // Switch cluster
    const c = new THREE.Shape();
    c.moveTo(d * 0.44, 0.075);
    c.lineTo(d * 0.72, 0.065);
    c.lineTo(d * 0.72, -0.045);
    c.bezierCurveTo(d * 0.62, -0.05, d * 0.55, -0.1, d * 0.44, -0.125);
    c.closePath();
    const cl = mesh(E(c, 0.012, 0.008), m.gloss);
    cl.position.z = 0.0;
    g.add(cl);
    for (let i = 0; i < 3; i++) {
      const led = mesh(new THREE.BoxGeometry(0.045, 0.005, 0.004), m.molten);
      led.position.set(d * (0.5 + i * 0.085), 0.012 - (i === 0 ? 0.01 : 0), 0.023);
      g.add(led);
    }
    // Shift paddle
    const ps = new THREE.Shape();
    ps.moveTo(d * 0.5, 0.2);
    ps.lineTo(d * 0.76, 0.34);
    ps.lineTo(d * 0.8, 0.02);
    ps.lineTo(d * 0.5, 0.0);
    ps.closePath();
    const pd = mesh(E(ps, 0.012, 0.01), m.brushed);
    pd.position.z = -0.15;
    pd.rotation.set(0.25, d * -0.12, 0);
    g.add(pd);
  }
  const low = new THREE.Shape();
  low.moveTo(-0.14, -0.2);
  low.lineTo(-0.1, -0.72);
  low.lineTo(0.1, -0.72);
  low.lineTo(0.14, -0.2);
  low.closePath();
  low.holes.push(new THREE.Path([V2(-0.055, -0.38), V2(0.055, -0.38), V2(0.042, -0.62), V2(-0.042, -0.62)]));
  const lo = mesh(E(low, 0.03), m.satin);
  lo.position.z = -0.045;
  g.add(lo);

  // Shift lights: an arc of LEDs above the hub
  const leds = new THREE.Group();
  leds.name = "leds";
  for (let i = 0; i < 11; i++) {
    const a = Math.PI / 2 - (i - 5) * 0.115;
    const l = mesh(new THREE.BoxGeometry(0.04, 0.017, 0.01), m.molten.clone());
    l.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42 - 0.105, 0.03);
    l.rotation.z = a - Math.PI / 2;
    leds.add(l);
  }
  const pod = new THREE.Shape();
  pod.absarc(0, -0.105, 0.462, Math.PI / 2 - 0.68, Math.PI / 2 + 0.68, false);
  pod.absarc(0, -0.105, 0.34, Math.PI / 2 + 0.68, Math.PI / 2 - 0.68, true);
  pod.closePath();
  const podM = mesh(E(pod, 0.02, 0.012), m.gloss);
  podM.position.z = -0.012;
  g.add(podM, leds);
  // Drive-mode dials
  for (const d of [1, -1]) {
    const k = mesh(lathe([[0, 0.05], [0.038, 0.05], [0.045, 0.042], [0.047, 0]], 48), m.machined);
    k.position.set(d * 0.33, -0.27, 0.0);
    const kr = mesh(new THREE.TorusGeometry(0.056, 0.004, 8, 48), m.molten);
    kr.position.set(d * 0.33, -0.27, 0.004);
    g.add(k, kr);
  }

  // Hub: superellipse airbag cover
  const hub = new THREE.Shape();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = Math.sign(c) * Math.pow(Math.abs(c), 0.62) * 0.29;
    const y = Math.sign(s) * Math.pow(Math.abs(s), 0.62) * 0.225 - 0.03;
    if (i) hub.lineTo(x * (1 + y * 0.35), y);
    else hub.moveTo(x * (1 + y * 0.35), y);
  }
  const pad = mesh(E(hub, 0.07, 0.045), new THREE.MeshPhysicalMaterial({ color: "#101011", roughness: 0.46, bumpMap: leatherTexture(8, 8), bumpScale: 0.7, sheen: 0.4 }));
  pad.position.z = -0.03;
  g.add(pad);
  g.add(mesh(lathe([[0, 0.092], [0.11, 0.092], [0.122, 0.098], [0.13, 0.092], [0.132, 0.08]], 96), m.rubber));
  const br = mesh(new THREE.TorusGeometry(0.127, 0.004, 8, 96), m.steel);
  br.position.z = 0.097;
  g.add(br);
  g.add(badge(0.105, 0.096));
  // Column
  g.add(mesh(lathe([[0.2, -0.08], [0.2, -0.4], [0, -0.4]], 64), m.rubber));
  return g;
}

/** Studio: tall light bars in molten tones plus one cold key, read as reflections. */
export function buildLightRig() {
  const s = new THREE.Scene();
  s.background = new THREE.Color("#030203");
  const bar = (w: number, h: number, color: string, k: number, pos: [number, number, number]) => {
    const p = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    p.position.set(...pos);
    p.lookAt(0, 0, 0);
    s.add(p);
  };
  bar(7, 1.1, "#ffffff", 9, [0, 6, 3]);
  bar(2, 5, "#fff0e4", 3.2, [-5, 3, 5]);
  bar(1.2, 8, "#ff3a00", 16, [6, 0, 1.5]);
  bar(0.7, 8, "#ff7a10", 13, [5, 0, 4.4]);
  bar(0.35, 8, "#ffc040", 12, [3.6, 0, 6]);
  bar(1.6, 7, "#ff1c00", 9, [-6, -1, -2]);
  bar(8, 1.4, "#ff2600", 5, [0, -5.5, 2.5]);
  bar(5, 5, "#30201c", 1, [0, 0, 8]);
  return s;
}

/** Direct lights add shape on leather and rubber, where reflections do little. */
export function addLights(s: THREE.Object3D) {
  const key = new THREE.DirectionalLight("#ffe9dc", 2.6);
  key.position.set(-3, 5, 6);
  const hot = new THREE.PointLight("#ff3c00", 26, 0, 2);
  hot.position.set(3.4, 0.6, 2.2);
  const under = new THREE.PointLight("#ff2200", 12, 0, 2);
  under.position.set(-2.4, -2.6, 1.6);
  s.add(key, hot, under);
}

/** The client's logo bent out of neon tube, about 2 units wide. */
export function buildNeonSign(m: Materials, radius = 0.012) {
  const g = new THREE.Group();
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${Object.values(LOGO_PATHS).map((d) => `<path d="${d}"/>`).join("")}</svg>`);
  for (const p of svg.paths)
    for (const s of p.subPaths) {
      const pts = s.getPoints(18).map((q) => new THREE.Vector3((q.x - 627) / 420, -(q.y - 601) / 420, 0));
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 0; i < pts.length; i++) {
        const n = pts[(i + 1) % pts.length];
        if (pts[i].distanceTo(n) > 1e-4) path.add(new THREE.LineCurve3(pts[i], n));
      }
      const len = path.getLength();
      g.add(mesh(new THREE.TubeGeometry(path, Math.round(len * 60), radius, 8, true), m.molten));
    }
  return g;
}
