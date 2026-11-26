/** What is inside the bag: a swirling portal, warm light and paper cut-outs flying out. */
import {
  CircleGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Euler,
  Vector3,
} from "three";
import type { IntroState } from "@/animations/introState";
import { PALETTE } from "@/lib/palette";
import { mulberry } from "@/lib/random";
import { BAG, HALF_ARC, surfacePoint } from "./bag/shape";
import { BASIC_VERTEX, BRAND_GLSL, brandUniforms } from "./shaders";

function star(points: number, inner: number) {
  const shape = new Shape();
  for (let i = 0; i <= points * 2; i++) {
    const r = i % 2 === 0 ? 1 : inner;
    const a = (i / (points * 2)) * Math.PI * 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new ShapeGeometry(shape);
}

export function cutoutGeometries() {
  return [
    star(8, 0.45),
    star(5, 0.5),
    new CircleGeometry(0.85, 3),
    new RingGeometry(0.5, 0.95, 24),
    new PlaneGeometry(1.3, 1.3),
  ];
}

export const CUTOUT_COLORS = [
  PALETTE.pink,
  PALETTE.acid,
  PALETTE.cobalt,
  PALETTE.cream,
  PALETTE.purple,
  PALETTE.lime,
];

/** A shallow bowl whose rim meets the lining, shaped from the same cross-section as the bag. */
function bowlGeometry() {
  const columns = 64;
  const rows = 28;
  const rim = -0.04;
  const closed = { zip: 0, spread: 0 };
  const geometry = new PlaneGeometry(1, 1, columns, rows);
  const position = geometry.getAttribute("position");
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) * 2;
    const v = position.getY(i) * 2;
    const x = u * (BAG.halfLength - 0.015);
    // Walk down the wall until it reaches rim height.
    let d = 0.6;
    while (surfacePoint(x, 1, d, closed, point).y > rim && d < HALF_ARC) d += 0.02;
    const depth = 0.42 * (1 - v * v) * (1 - u ** 4);
    position.setXYZ(i, x, rim - depth, -v * (point.z - 0.012));
  }
  geometry.computeBoundingSphere();
  return geometry;
}

export function createInterior(particles: number) {
  const group = new Group();
  group.name = "bag-interior";

  const portalMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...brandUniforms(), uGlow: { value: 0 } },
    vertexShader: BASIC_VERTEX,
    fragmentShader: /* glsl */ `
      ${BRAND_GLSL}
      uniform float uGlow;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * vec2(3.1, 1.5);
        float r = length(p * vec2(0.72, 1.0));
        float a = atan(p.y, p.x);
        float swirl = r + 0.055 * sin(a * 6.0 + uTime * 5.0 + r * 5.0);
        // 6 / 2pi: one full turn advances a whole colour cycle, so the angle wrap is invisible.
        float rings = -log(swirl + 0.06) * 4.2 + uTime * 3.2 + a * 0.9549297;
        vec3 color = brandBand(rings);
        color = mix(color, brandBand(rings + 1.0), halftone(p * 22.0, fract(rings) * 0.62));
        color = mix(uAcid, color, smoothstep(0.04, 0.2, swirl));
        // Darken where the floor meets the walls, so it reads as depth.
        vec2 edge = abs(vUv - 0.5) * 2.0;
        float rim = pow(pow(edge.x, 4.0) + pow(edge.y, 4.0), 0.25);
        color = mix(color, uPurple * 0.5, smoothstep(0.55, 0.9, rim) * 0.7);
        // Melt into the lining so no hard seam shows where the floor meets the walls.
        float alpha = 1.0 - smoothstep(0.74, 0.98, rim);
        gl_FragColor = vec4(color * (0.12 + uGlow * 0.95), alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const portalGeometry = bowlGeometry();
  const portal = new Mesh(portalGeometry, portalMaterial);
  group.add(portal);

  const light = new PointLight("#ffb347", 0, 3.4, 1.6);
  light.position.set(0, 0.35, 0);
  group.add(light);

  const geometries = cutoutGeometries();
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const rand = mulberry(77);
  const perShape = Math.ceil(particles / geometries.length);
  const swarms = geometries.map((geometry) => {
    const mesh = new InstancedMesh(geometry, material, perShape);
    mesh.frustumCulled = false;
    const seeds = Array.from({ length: perShape }, (_, i) => {
      mesh.setColorAt(i, new Color(CUTOUT_COLORS[Math.floor(rand() * CUTOUT_COLORS.length)]));
      return {
        x: (rand() - 0.5) * 2.1,
        z: (rand() - 0.5) * 0.4,
        phase: rand(),
        speed: 0.45 + rand() * 0.6,
        size: 0.035 + rand() * 0.065,
        spin: (rand() - 0.5) * 7,
      };
    });
    group.add(mesh);
    return { mesh, seeds };
  });

  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3();

  return {
    group,
    update(state: IntroState) {
      portalMaterial.uniforms.uTime.value = state.time;
      portalMaterial.uniforms.uGlow.value = state.glow;
      light.intensity = state.glow * 4.5;
      // Nothing inside exists until the zipper moves, so it can never show during the entrance.
      group.visible = state.zip > 0.001;
      const reach = state.glow;
      for (const { mesh, seeds } of swarms) {
        mesh.visible = reach > 0.02;
        seeds.forEach((s, i) => {
          const life = (s.phase + state.time * s.speed) % 1;
          position.set(s.x * (1 + life * 0.75), -0.15 + life * 2.7 * reach, s.z * (1 + life * 4.2));
          rotation.setFromEuler(
            euler.set(
              -Math.PI / 3 + life * s.spin * 0.4,
              life * s.spin * 0.5,
              state.time * s.spin * 0.35,
            ),
          );
          scale.setScalar(s.size * Math.sin(Math.PI * life) * reach);
          mesh.setMatrixAt(i, matrix.compose(position, rotation, scale));
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      portalGeometry.dispose();
      portalMaterial.dispose();
      material.dispose();
      for (const g of geometries) g.dispose();
      for (const { mesh } of swarms) mesh.dispose();
    },
  };
}
