import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import type { IntroState } from "@/animations/introState";
import { PALETTE } from "@/lib/palette";
import { createHandles } from "./handles";
import { BAG, HALF_ARC, type Opening, type Side, smoothstep, surfacePoint } from "./shape";
import {
  type BagFonts,
  paintBack,
  paintCap,
  paintFront,
  paintLining,
  paintShadow,
  paintTag,
  paintWebbing,
  weaveNormalMap,
} from "./textures";
import { createZipper } from "./zipper";

export interface Quality {
  /** Texture pixels per world unit on the printed fabric. */
  pixelsPerUnit: number;
  lengthSegments: number;
  aroundSegments: number;
  particles: number;
  shadows: boolean;
  maxDpr: number;
}

/**
 * The contract the intro depends on. A Blender GLB can replace the procedural bag by
 * returning the same three members.
 */
export interface BagRig {
  group: Group;
  update(state: IntroState): void;
  dispose(): void;
}

/** Soft coloured rim light so the silhouette reads as illustration. */
function addRim(material: MeshStandardMaterial, color: string, strength: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rimColor = { value: new Color(color) };
    shader.uniforms.rimStrength = { value: strength };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 rimColor;\nuniform float rimStrength;",
      )
      .replace(
        "#include <opaque_fragment>",
        `float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
         outgoingLight += rimColor * rim * rimStrength;
         #include <opaque_fragment>`,
      );
  };
}

function createHalf(side: Side, quality: Quality) {
  const nx = quality.lengthSegments;
  const nd = quality.aroundSegments;
  const L = BAG.halfLength;
  const geometry = new BufferGeometry();
  const count = (nx + 1) * (nd + 1);
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2);
  const xs: number[] = [];
  const ds: number[] = [];
  // The back half runs the other way so both halves wind outward.
  for (let i = 0; i <= nx; i++) xs.push(side * (-L + (2 * L * i) / nx));
  // Extra rows near the zipper, where the fabric moves.
  for (let j = 0; j <= nd; j++) ds.push(HALF_ARC * Math.pow(j / nd, 1.25));

  const index: number[] = [];
  for (let i = 0; i <= nx; i++) {
    for (let j = 0; j <= nd; j++) {
      const v = i * (nd + 1) + j;
      uv[v * 2] = i / nx;
      uv[v * 2 + 1] = 1 - ds[j] / HALF_ARC;
      if (i < nx && j < nd) {
        const next = v + nd + 1;
        index.push(v, v + 1, next, v + 1, next + 1, next);
      }
    }
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(index);

  const point = new Vector3();
  function update(opening: Opening) {
    const position = geometry.getAttribute("position") as BufferAttribute;
    for (let i = 0; i <= nx; i++) {
      for (let j = 0; j <= nd; j++) {
        surfacePoint(xs[i], side, ds[j], opening, point);
        position.setXYZ(i * (nd + 1) + j, point.x, point.y, point.z);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  return { geometry, update };
}

/** Closed outline of the bag's end at x. */
function endRing(x: number, steps: number): Vector3[] {
  const closed: Opening = { zip: 0, spread: 0 };
  const ring: Vector3[] = [];
  for (let j = 0; j < steps; j++)
    ring.push(surfacePoint(x, 1, (HALF_ARC * j) / steps, closed, new Vector3()));
  for (let j = steps; j > 0; j--)
    ring.push(surfacePoint(x, -1, (HALF_ARC * j) / steps, closed, new Vector3()));
  return ring;
}

function createCap(end: 1 | -1, steps: number) {
  const ring = endRing(end * BAG.halfLength, steps);
  const rings = 10;
  const centerY = 0.02;
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const n = ring.length;
  for (let k = 0; k <= rings; k++) {
    const r = 1 - k / rings;
    for (const p of ring) {
      const y = centerY + (p.y - centerY) * r;
      const z = p.z * r;
      positions.push(p.x + end * 0.17 * (1 - r ** 4), y, z);
      uvs.push(
        0.5 - (end * z) / (BAG.halfDepth * 1.9),
        0.5 + (y - centerY) / ((BAG.top + BAG.bottom) * 0.95),
      );
    }
  }
  for (let k = 0; k < rings; k++) {
    for (let j = 0; j < n; j++) {
      const a = k * n + j;
      const b = k * n + ((j + 1) % n);
      const c = a + n;
      const d = b + n;
      if (end === 1) index.push(a, b, c, b, d, c);
      else index.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return { geometry, ring };
}

export function createBag(fonts: BagFonts, env: Texture, quality: Quality): BagRig {
  const group = new Group();
  group.name = "tricult-bag";
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  const weave = track(weaveNormalMap());
  weave.repeat.set(11, 9);
  const capWeave = track(weave.clone());
  capWeave.repeat.set(6, 6);

  const fabric = (map: Texture, normalMap: Texture = weave) => {
    const material = track(
      new MeshStandardMaterial({
        map,
        normalMap,
        normalScale: new Vector2(0.42, 0.42),
        roughness: 0.86,
        side: FrontSide,
      }),
    );
    addRim(material, "#ff9ecb", 0.55);
    return material;
  };

  const frontMap = track(paintFront(fonts, quality.pixelsPerUnit));
  const backMap = track(paintBack(quality.pixelsPerUnit * 0.5));
  const liningMap = track(paintLining(quality.pixelsPerUnit * 2));
  const lining = track(
    new MeshStandardMaterial({
      map: liningMap,
      emissive: new Color("#ffffff"),
      emissiveMap: liningMap,
      emissiveIntensity: 0,
      roughness: 0.75,
      side: BackSide,
    }),
  );

  const halves = ([1, -1] as Side[]).map((side) => {
    const half = createHalf(side, quality);
    track(half.geometry);
    const outer = new Mesh(half.geometry, fabric(side === 1 ? frontMap : backMap));
    outer.name = side === 1 ? "front-panel" : "back-panel";
    outer.castShadow = quality.shadows;
    outer.receiveShadow = quality.shadows;
    const inner = new Mesh(half.geometry, lining);
    inner.name = `${outer.name}-lining`;
    group.add(outer, inner);
    return half;
  });

  const capMap = track(paintCap(Math.round(quality.pixelsPerUnit * 1.4)));
  const capMaterial = fabric(capMap, capWeave);
  const piping = track(new MeshStandardMaterial({ color: PALETTE.ink, roughness: 0.55 }));
  addRim(piping, "#ff9ecb", 0.7);
  for (const end of [1, -1] as const) {
    const cap = createCap(end, 48);
    track(cap.geometry);
    const mesh = new Mesh(cap.geometry, capMaterial);
    mesh.name = end === 1 ? "end-cap-right" : "end-cap-left";
    mesh.castShadow = quality.shadows;
    group.add(mesh, new Mesh(cap.geometry, lining));
    const curve = new CatmullRomCurve3(cap.ring, true);
    const tube = track(new TubeGeometry(curve, 160, 0.034, 10, true));
    group.add(new Mesh(tube, piping));
  }

  const zipper = createZipper(env, quality.lengthSegments);
  track(zipper);
  group.add(zipper.group);

  const handles = createHandles(track(paintWebbing()));
  track(handles);
  group.add(handles.group);

  // Luggage tag hanging from a D-ring on the near end.
  const tag = new Group();
  tag.name = "luggage-tag";
  tag.position.set(BAG.halfLength + 0.17, 0.42, -0.46);
  const dRing = track(new TorusGeometry(0.09, 0.018, 10, 28));
  const ringMesh = new Mesh(dRing, zipper.chrome);
  ringMesh.rotation.y = Math.PI / 2;
  const cordCurve = new CatmullRomCurve3([
    new Vector3(0, -0.07, 0),
    new Vector3(0.06, -0.18, 0.02),
    new Vector3(0.08, -0.3, 0.03),
  ]);
  const cord = track(new TubeGeometry(cordCurve, 16, 0.009, 6));
  const cardGeometry = track(new PlaneGeometry(0.28, 0.44));
  const cardMaterial = track(
    new MeshStandardMaterial({ map: track(paintTag(fonts)), roughness: 0.8, side: 2 }),
  );
  const card = new Mesh(cardGeometry, cardMaterial);
  card.position.set(0.095, -0.5, 0.035);
  card.rotation.set(0, Math.PI * 0.4, 0.07);
  card.castShadow = quality.shadows;
  tag.add(ringMesh, new Mesh(cord, piping), card);
  group.add(tag);

  const shadowGeometry = track(new PlaneGeometry(5.3, 2.9));
  const shadowMaterial = track(
    new MeshBasicMaterial({ map: track(paintShadow()), transparent: true, depthWrite: false }),
  );
  const shadow = new Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -BAG.bottom - 0.02;
  shadow.name = "contact-shadow";

  // The shadow stays on the floor while the bag drops in.
  const body = new Group();
  body.add(...group.children);
  group.add(body, shadow);

  let lastKey = "";
  return {
    group,
    update(state) {
      const opening: Opening = { zip: state.zip, spread: state.spread };
      const fall = smoothstep(1.15, 1.75, state.time);
      const swing = smoothstep(1.2, 1.55, state.time) * (1 - smoothstep(2.5, 2.9, state.time));
      const lift = swing + Math.sin(state.time * 22) * 0.12 * swing;

      const key = `${opening.zip.toFixed(4)}|${opening.spread.toFixed(4)}|${fall.toFixed(3)}|${swing.toFixed(3)}|${lift.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        for (const half of halves) half.update(opening);
        zipper.update(opening, swing, lift);
        handles.update(opening, fall);
      }

      const away = 1 - state.enter;
      body.position.y = away * 0.85 + Math.sin(Math.min(1, state.time / 1.1) * Math.PI) * 0.03;
      body.rotation.set(away * 0.12, away * -0.75, away * 0.1);
      const scale = 0.78 + state.enter * 0.22;
      body.scale.setScalar(scale);
      shadowMaterial.opacity = 0.15 + state.enter * 0.75;
      shadow.scale.setScalar(0.65 + state.enter * 0.35);
      tag.rotation.x = Math.sin(state.time * 6) * 0.2 * Math.max(0, 1 - state.time / 2.2);
      lining.emissiveIntensity = state.glow * 0.5;
    },
    dispose() {
      for (const item of disposables) item.dispose();
    },
  };
}
