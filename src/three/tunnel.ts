/** The world on the other side of the zipper: a striped flight with floating cut-outs. */
import {
  BackSide,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import type { IntroState } from "@/animations/introState";
import { PALETTE } from "@/lib/palette";
import { mulberry } from "@/lib/random";
import { CUTOUT_COLORS, cutoutGeometries } from "./interior";
import { BASIC_VERTEX, BRAND_GLSL, brandUniforms } from "./shaders";

/** Far below the bag so the two worlds never overlap. */
export const TUNNEL = { y: -80, start: 4, travel: 38, length: 60, radius: 3.2 } as const;

export function createTunnel(particles: number) {
  const group = new Group();
  group.name = "tunnel";
  group.position.y = TUNNEL.y;

  const wallMaterial = new ShaderMaterial({
    uniforms: { ...brandUniforms(), uCamera: { value: TUNNEL.start as number } },
    vertexShader: BASIC_VERTEX,
    side: BackSide,
    fragmentShader: /* glsl */ `
      ${BRAND_GLSL}
      uniform float uCamera;
      varying vec3 vPosition;
      void main() {
        float a = atan(vPosition.y, vPosition.x) / 6.2831853;
        float z = vPosition.z;
        float petal = abs(fract(a * 12.0) - 0.5);
        float v = z * 0.85 + sin(a * 37.699 + z * 0.7 + uTime * 2.0) * 0.38 + petal * 1.1
          + a * 6.0 + uTime * 2.4;
        vec3 color = brandBand(v);
        float dots = halftone(vec2(a * 110.0, z * 5.5), fract(v) * 0.6);
        color = mix(color, brandBand(v + 2.0), dots);
        float depth = smoothstep(7.0, 24.0, uCamera - z);
        color = mix(color, uPurple * 0.35, depth);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const wallGeometry = new CylinderGeometry(
    TUNNEL.radius,
    TUNNEL.radius,
    TUNNEL.length,
    72,
    1,
    true,
  );
  wallGeometry.rotateX(Math.PI / 2);
  // Keep shader coordinates in tunnel space.
  wallGeometry.translate(0, 0, TUNNEL.start + 6 - TUNNEL.length / 2);
  group.add(new Mesh(wallGeometry, wallMaterial));

  const flat = (color: string) => new MeshBasicMaterial({ color, side: DoubleSide });

  // Polygonal frames to punch through.
  const frameGeometry = new RingGeometry(2.05, 2.32, 6);
  const frameMaterials = [PALETTE.acid, PALETTE.cream, PALETTE.pink].map(flat);
  const frames = Array.from({ length: 8 }, (_, i) => {
    const mesh = new Mesh(frameGeometry, frameMaterials[i % frameMaterials.length]);
    mesh.position.z = -2 - i * 4.6;
    group.add(mesh);
    return mesh;
  });

  const exitGeometry = new CircleGeometry(1.5, 48);
  const exitMaterial = flat(PALETTE.acid);
  const exit = new Mesh(exitGeometry, exitMaterial);
  exit.position.z = TUNNEL.start - TUNNEL.travel - 7;
  group.add(exit);

  const geometries = cutoutGeometries();
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const rand = mulberry(131);
  const perShape = Math.ceil((particles * 1.6) / geometries.length);
  const swarms = geometries.map((geometry) => {
    const mesh = new InstancedMesh(geometry, material, perShape);
    mesh.frustumCulled = false;
    const seeds = Array.from({ length: perShape }, (_, i) => {
      mesh.setColorAt(i, new Color(CUTOUT_COLORS[Math.floor(rand() * CUTOUT_COLORS.length)]));
      return {
        angle: rand() * Math.PI * 2,
        radius: 0.9 + rand() * 1.7,
        z: TUNNEL.start - rand() * (TUNNEL.travel + 5),
        size: 0.09 + rand() * 0.2,
        spin: (rand() - 0.5) * 6,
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
      group.visible = state.inTunnel > 0.5;
      if (!group.visible) return;
      wallMaterial.uniforms.uTime.value = state.time;
      wallMaterial.uniforms.uCamera.value = TUNNEL.start - TUNNEL.travel * state.tunnel;
      frames.forEach((frame, i) => {
        frame.rotation.z = state.time * (i % 2 === 0 ? 1.6 : -1.6) + i;
      });
      exit.rotation.z = state.time * 2;
      for (const { mesh, seeds } of swarms) {
        seeds.forEach((s, i) => {
          const angle = s.angle + state.time * s.spin * 0.25;
          position.set(Math.cos(angle) * s.radius, Math.sin(angle) * s.radius, s.z);
          rotation.setFromEuler(
            euler.set(state.time * s.spin * 0.3, state.time * s.spin * 0.2, angle),
          );
          scale.setScalar(s.size);
          mesh.setMatrixAt(i, matrix.compose(position, rotation, scale));
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      for (const g of [wallGeometry, frameGeometry, exitGeometry, ...geometries]) g.dispose();
      for (const m of [wallMaterial, exitMaterial, material, ...frameMaterials]) m.dispose();
      for (const { mesh } of swarms) mesh.dispose();
    },
  };
}
