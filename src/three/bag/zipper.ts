import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Shape,
  type Texture,
  TorusGeometry,
  Vector3,
} from "three";
import { PALETTE } from "@/lib/palette";
import { BAG, type Opening, type Side, sliderX, surfacePoint } from "./shape";

const TAPE_WIDTH = 0.095;
const PITCH = 0.047;
const SIDES: Side[] = [1, -1];

const a = new Vector3();
const b = new Vector3();
const along = new Vector3();
const across = new Vector3();
const normal = new Vector3();
const point = new Vector3();
const matrix = new Matrix4();

/** Orthonormal frame on the fabric: along the zipper, outward normal, across the tape. */
function frame(x: number, side: Side, d: number, opening: Opening) {
  surfacePoint(x - 0.01, side, d, opening, a);
  surfacePoint(x + 0.01, side, d, opening, b);
  along.subVectors(b, a).normalize();
  surfacePoint(x, side, d, opening, a);
  surfacePoint(x, side, d + 0.04, opening, b);
  across.subVectors(b, a).normalize();
  // Down-the-fabric crossed with along-the-zipper points outward on the front half.
  normal.crossVectors(across, along).multiplyScalar(side).normalize();
}

function roundedShape(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const s = new Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

export function createZipper(env: Texture, segments: number) {
  const group = new Group();
  group.name = "zipper";

  const tapeMaterial = new MeshStandardMaterial({
    color: PALETTE.ink,
    roughness: 0.92,
    side: DoubleSide,
  });
  const brass = new MeshStandardMaterial({
    color: "#ffce5c",
    metalness: 0.92,
    roughness: 0.28,
    envMap: env,
  });
  const chrome = new MeshStandardMaterial({
    color: "#f3efe6",
    metalness: 0.95,
    roughness: 0.2,
    envMap: env,
  });
  const pullMaterial = new MeshStandardMaterial({ color: PALETTE.pink, roughness: 0.6 });

  const from = -BAG.zipHalf - 0.06;
  const to = BAG.zipHalf + 0.06;

  const tapes = SIDES.map((side) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array((segments + 1) * 2 * 3), 3),
    );
    const index: number[] = [];
    for (let i = 0; i < segments; i++) {
      const v = i * 2;
      index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, tapeMaterial);
    mesh.name = side === 1 ? "zipper-tape-front" : "zipper-tape-back";
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    group.add(mesh);
    return { side, geometry };
  });

  const perSide = Math.floor((BAG.zipHalf * 2) / PITCH);
  const toothGeometry = new BoxGeometry(PITCH * 0.5, 0.032, 0.056);
  const teeth = new InstancedMesh(toothGeometry, brass, perSide * 2);
  teeth.name = "zipper-teeth";
  teeth.frustumCulled = false;
  group.add(teeth);

  // End stops.
  const stopGeometry = new BoxGeometry(0.09, 0.06, 0.15);
  for (const x of [-BAG.zipHalf - 0.06, BAG.zipHalf + 0.08]) {
    const stop = new Mesh(stopGeometry, brass);
    surfacePoint(x, 1, 0, { zip: 0, spread: 0 }, stop.position);
    stop.position.y += 0.02;
    group.add(stop);
  }

  // Slider with a swinging pull tab.
  const slider = new Group();
  slider.name = "zipper-slider";
  const bodyGeometry = new ExtrudeGeometry(roundedShape(0.23, 0.17, 0.065), {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    bevelSegments: 3,
  });
  bodyGeometry.rotateX(-Math.PI / 2);
  const body = new Mesh(bodyGeometry, chrome);
  body.position.y = 0.025;
  body.castShadow = true;
  const bridgeGeometry = new TorusGeometry(0.05, 0.016, 10, 20, Math.PI);
  const bridge = new Mesh(bridgeGeometry, chrome);
  bridge.position.set(0.01, 0.092, 0);
  slider.add(body, bridge);

  const pull = new Group();
  pull.name = "zipper-pull";
  pull.position.set(0.01, 0.12, 0);
  const ringGeometry = new TorusGeometry(0.065, 0.014, 10, 28);
  const ring = new Mesh(ringGeometry, chrome);
  ring.rotation.x = Math.PI / 2;
  ring.position.x = 0.055;
  const linkGeometry = new CylinderGeometry(0.014, 0.014, 0.08, 10);
  const link = new Mesh(linkGeometry, chrome);
  link.rotation.z = Math.PI / 2;
  link.position.x = 0.14;
  const tabShape = roundedShape(0.3, 0.13, 0.055);
  const hole = new Shape();
  hole.absarc(-0.09, 0, 0.026, 0, Math.PI * 2, true);
  tabShape.holes.push(hole);
  const tabGeometry = new ExtrudeGeometry(tabShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
    bevelSegments: 2,
  });
  tabGeometry.rotateX(-Math.PI / 2);
  const tab = new Mesh(tabGeometry, pullMaterial);
  tab.position.set(0.31, -0.013, 0);
  tab.castShadow = true;
  pull.add(ring, link, tab);
  slider.add(pull);
  group.add(slider);

  function update(opening: Opening, swing: number, lift: number) {
    for (const { side, geometry } of tapes) {
      const position = geometry.getAttribute("position") as BufferAttribute;
      for (let i = 0; i <= segments; i++) {
        const x = from + ((to - from) * i) / segments;
        for (let j = 0; j < 2; j++) {
          const d = j * TAPE_WIDTH;
          frame(x, side, d, opening);
          surfacePoint(x, side, d, opening, point).addScaledVector(normal, 0.009);
          position.setXYZ(i * 2 + j, point.x, point.y, point.z);
        }
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
    }

    let n = 0;
    for (const side of SIDES) {
      for (let i = 0; i < perSide; i++) {
        // The back row is offset by half a pitch so closed teeth interlock.
        const x = -BAG.zipHalf + (i + (side === 1 ? 0.25 : 0.75)) * PITCH;
        frame(x, side, 0.008, opening);
        surfacePoint(x, side, 0.008, opening, point).addScaledVector(normal, 0.022);
        across.crossVectors(along, normal).normalize();
        matrix.makeBasis(along, normal, across).setPosition(point);
        teeth.setMatrixAt(n++, matrix);
      }
    }
    teeth.instanceMatrix.needsUpdate = true;

    const x = Math.min(BAG.zipHalf, Math.max(-BAG.zipHalf + 0.05, sliderX(opening.zip)));
    surfacePoint(x, 1, 0, opening, slider.position);
    surfacePoint(x - 0.08, 1, 0, opening, a);
    surfacePoint(x + 0.08, 1, 0, opening, b);
    slider.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    // swing turns the tab from hanging forward (resting) to leading the slider (pulled).
    pull.rotation.set(0, -Math.PI * 0.36 * (1 - swing), 0.12 + lift * 0.42);
  }

  function dispose() {
    for (const { geometry } of tapes) geometry.dispose();
    for (const g of [
      toothGeometry,
      stopGeometry,
      bodyGeometry,
      bridgeGeometry,
      ringGeometry,
      linkGeometry,
      tabGeometry,
    ])
      g.dispose();
    for (const m of [tapeMaterial, brass, chrome, pullMaterial]) m.dispose();
    teeth.dispose();
  }

  return { group, update, dispose, chrome };
}
