"use client";

/** WebGL stage. Loaded dynamically so Three.js never blocks the website itself. */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { PCFShadowMap, type PerspectiveCamera, PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAMERA_FOV, CULTURE_AT, CULTURE_TIMING } from "@/animations/animationConfig";
import type { IntroState } from "@/animations/introState";
import { detectQuality } from "@/lib/device";
import { CANVAS_FONTS } from "@/lib/fonts";
import { createBag, type Quality } from "@/three/bag/createBag";
import { applyCamera } from "@/three/camera";
import { createInterior } from "@/three/interior";
import { createTunnel } from "@/three/tunnel";

interface Props {
  state: IntroState;
  onReady: () => void;
  onError: (error: unknown) => void;
}

type World = ReturnType<typeof buildWorld>;

function buildWorld(env: Parameters<typeof createBag>[1], quality: Quality) {
  const bag = createBag(CANVAS_FONTS, env, quality);
  const interior = createInterior(quality.particles);
  const tunnel = createTunnel(quality.particles);
  return {
    parts: [bag, interior, tunnel],
    update(state: IntroState) {
      // Nothing 3D is on screen once the cultures take over.
      if (state.time > CULTURE_AT(0) + CULTURE_TIMING.transition) {
        bag.group.visible = interior.group.visible = tunnel.group.visible = false;
        return;
      }
      bag.update(state);
      interior.update(state);
      tunnel.update(state);
      bag.group.visible = state.inTunnel < 0.5;
      if (state.inTunnel > 0.5) interior.group.visible = false;
    },
  };
}

function Scene({ state, quality, onReady, onError }: Props & { quality: Quality }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const [world, setWorld] = useState<World | null>(null);

  useEffect(() => {
    let cancelled = false;
    let built: World | null = null;
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);

    async function load() {
      // The wordmark is painted into the fabric, so its font must be ready first.
      await Promise.all([
        document.fonts.load(`400 100px ${CANVAS_FONTS.display}`),
        document.fonts.load(`800 100px ${CANVAS_FONTS.body}`),
      ]);
      if (cancelled) return;
      built = buildWorld(env.texture, quality);
      setWorld(built);
    }
    load().catch(onError);

    return () => {
      cancelled = true;
      built?.parts.forEach((part) => part.dispose());
      env.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, quality, onError]);

  useEffect(() => {
    if (!world) return;
    let cancelled = false;
    world.update(state);
    // Compile every shader before playback. Hidden worlds are shown for this, otherwise
    // their programs would be built mid-animation and freeze it for up to a second.
    const showAll = () => scene.traverse((object) => void (object.visible = true));
    showAll();
    gl.compileAsync(scene, camera)
      .then(() => {
        if (cancelled) return;
        // One real draw also builds the shadow shaders and uploads textures.
        showAll();
        gl.render(scene, camera);
        world.update(state);
        gl.render(scene, camera);
        onReady();
      })
      .catch(onError);
    return () => {
      cancelled = true;
    };
  }, [world, state, gl, scene, camera, onReady, onError]);

  useFrame((frame) => {
    if (!world) return;
    world.update(state);
    applyCamera(frame.camera as PerspectiveCamera, state);
  });

  return (
    <>
      <hemisphereLight args={["#fff1dc", "#6d2a9e", 1.75]} />
      <directionalLight
        position={[-2.4, 5.2, 4.2]}
        intensity={1.9}
        color="#fff0d6"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <directionalLight position={[4.5, 1.8, -3.5]} intensity={1.5} color="#ff5aa8" />
      <directionalLight position={[5, 0.6, 3]} intensity={0.45} color="#8aa4ff" />
      {world?.parts.map((part) => (
        <primitive key={part.group.uuid} object={part.group} />
      ))}
    </>
  );
}

export default function IntroStage(props: Props) {
  const [quality] = useState(detectQuality);
  return (
    <Canvas
      flat
      shadows={quality.shadows ? { type: PCFShadowMap } : false}
      dpr={[1, quality.maxDpr]}
      camera={{ fov: CAMERA_FOV, near: 0.05, far: 120, position: [4.4, 2.5, 8.3] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // Reading shader logs forces a synchronous wait on the GPU; keep it for development.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        gl.domElement.addEventListener("webglcontextlost", () => {
          // R3F drops the context on purpose after unmounting; only a visible loss is a failure.
          if (gl.domElement.isConnected) props.onError(new Error("WebGL context lost"));
        });
      }}
      aria-hidden="true"
    >
      <Scene {...props} quality={quality} />
    </Canvas>
  );
}
