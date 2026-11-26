import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Texture,
  Vector3,
} from "three";
import { type Opening, type Side, surfacePoint } from "./shape";

const SAMPLES = 72;
const WIDTH = 0.13;
const THICKNESS = 0.04;
const FORWARD = new Vector3(0, 0, 1);
/** Where the strap rests once flopped: (index of control point, x, distance from zipper). */
const RESTING: [number, number, number][] = [
  [1, -0.58, 0.57],
  [2, -0.34, 0.63],
  [3, 0.34, 0.63],
  [4, 0.58, 0.57],
];

/** Corner order of the strap's rectangular profile, as (width, thickness) signs. */
const PROFILE: [number, number][] = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
];

function createStrap(material: MeshStandardMaterial, side: Side) {
  const geometry = new BufferGeometry();
  const count = (SAMPLES + 1) * 8;
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2);
  const index: number[] = [];
  for (let face = 0; face < 4; face++) {
    const base = face * (SAMPLES + 1) * 2;
    for (let i = 0; i <= SAMPLES; i++) {
      for (let j = 0; j < 2; j++) {
        const v = base + i * 2 + j;
        uv[v * 2] = i / SAMPLES;
        uv[v * 2 + 1] = j;
      }
      if (i < SAMPLES) {
        const v = base + i * 2;
        index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.name = side === 1 ? "handle-front" : "handle-back";

  const left = new Vector3();
  const right = new Vector3();
  const points = Array.from({ length: 6 }, () => new Vector3());
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  const p = new Vector3();
  const tangent = new Vector3();
  const widthAxis = new Vector3();
  const thickAxis = new Vector3();
  const corners = Array.from({ length: 4 }, () => new Vector3());

  const rest = new Vector3();
  const reference = new Vector3();
  const restNormal = new Vector3(0, 0.72, side * 0.69);

  function update(opening: Opening, tilt: number, flop: number) {
    surfacePoint(-0.7, side, 0.52, opening, left);
    surfacePoint(0.7, side, 0.52, opening, right);
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    // Offsets are (rise, outward) from an anchor, rotated by the tilt.
    const place = (out: Vector3, anchor: Vector3, x: number, rise: number, outward: number) =>
      out.set(
        x,
        anchor.y + rise * cos - outward * sin,
        anchor.z + side * (rise * sin + outward * cos),
      );
    place(points[0], left, left.x, 0, 0.012);
    place(points[1], left, left.x + 0.03, 0.36, 0.1);
    place(points[2], left, -0.36, 0.72, 0.03);
    place(points[3], right, 0.36, 0.72, 0.03);
    place(points[4], right, right.x - 0.03, 0.36, 0.1);
    place(points[5], right, right.x, 0, 0.012);
    for (const [k, x, d] of RESTING) {
      surfacePoint(x, side, d, opening, rest).addScaledVector(restNormal, 0.055);
      points[k].lerp(rest, flop);
      // Arc outward on the way down so the strap never cuts through the fabric.
      points[k].addScaledVector(restNormal, Math.sin(flop * Math.PI) * 0.12);
    }
    reference.copy(FORWARD).lerp(restNormal, flop);
    curve.updateArcLengths();

    const position = geometry.getAttribute("position") as BufferAttribute;
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      curve.getPoint(t, p);
      curve.getTangent(t, tangent);
      widthAxis.crossVectors(tangent, reference).normalize();
      thickAxis.crossVectors(widthAxis, tangent).normalize();
      PROFILE.forEach(([w, h], k) => {
        corners[k]
          .copy(p)
          .addScaledVector(widthAxis, (w * WIDTH) / 2)
          .addScaledVector(thickAxis, (h * THICKNESS) / 2);
      });
      for (let face = 0; face < 4; face++) {
        const base = face * (SAMPLES + 1) * 2 + i * 2;
        const c0 = corners[face];
        const c1 = corners[(face + 1) % 4];
        position.setXYZ(base, c0.x, c0.y, c0.z);
        position.setXYZ(base + 1, c1.x, c1.y, c1.z);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  return { mesh, geometry, update };
}

export function createHandles(webbing: Texture) {
  const group = new Group();
  group.name = "handles";
  const material = new MeshStandardMaterial({ map: webbing, roughness: 0.85, side: DoubleSide });
  const front = createStrap(material, 1);
  const back = createStrap(material, -1);
  group.add(front.mesh, back.mesh);

  return {
    group,
    /** `fall` is 0 for upright handles and 1 once they are clear of the zipper. */
    update(opening: Opening, fall: number) {
      // The front strap flops flat above the print; the back one only leans away.
      front.update(opening, 0.16, fall);
      back.update(opening, 0.3 + fall * 0.45 + opening.spread * 0.45, 0);
    },
    dispose() {
      front.geometry.dispose();
      back.geometry.dispose();
      material.dispose();
    },
  };
}
