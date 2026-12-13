import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { EquirectangularReflectionMapping } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { useReducedMotion } from "@webstudio/ui-components/preferences";
import { createParticleMaterial } from "@webstudio/shaders";

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function SceneCanvas({
  label,
  children,
  fallback = "3D preview unavailable.",
  height = "clamp(16rem,50vh,34rem)",
  continuous = false,
}: {
  label: string;
  children: ReactNode;
  fallback?: ReactNode;
  height?: string;
  continuous?: boolean;
}) {
  const reduce = useReducedMotion();
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    setAvailable(Boolean(probe));
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);
  return (
    <div
      role="region"
      aria-label={label}
      style={{ height, width: "100%", minWidth: 0, position: "relative" }}
    >
      {available === null ? (
        <span role="status">Loading preview…</span>
      ) : available ? (
        <SceneBoundary fallback={fallback}>
          <Canvas
            dpr={[1, 1.5]}
            frameloop={continuous && !reduce ? "always" : "demand"}
            camera={{ position: [3, 2.2, 4], fov: 43, near: 0.05, far: 150 }}
            gl={{ alpha: true, antialias: true }}
            fallback={fallback}
          >
            <Suspense fallback={null}>{children}</Suspense>
          </Canvas>
        </SceneBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <hemisphereLight args={["#faf7ef", "#788298", 1.1 * intensity]} />
      <directionalLight position={[3, 5, 4]} intensity={2.4 * intensity} />
      <directionalLight position={[-3, 2, -3]} intensity={1.8 * intensity} />
    </>
  );
}
/** Angles in radians. Change viewKey to restore the specified view after orbiting. */
export function CameraRig({
  azimuth = 0.65,
  elevation = 0.38,
  distance = 5,
  targetX = 0,
  targetY = 0,
  targetZ = 0,
  viewKey = 0,
  interactive = true,
}: {
  azimuth?: number;
  elevation?: number;
  distance?: number;
  targetX?: number;
  targetY?: number;
  targetZ?: number;
  viewKey?: number | string;
  interactive?: boolean;
}) {
  const { camera, gl, invalidate } = useThree();
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enabled = interactive;
    controls.enablePan = false;
    controls.minDistance = 1;
    controls.maxDistance = 80;
    controls.target.set(targetX, targetY, targetZ);
    camera.position.set(
      targetX + distance * Math.cos(elevation) * Math.sin(azimuth),
      targetY + distance * Math.sin(elevation),
      targetZ + distance * Math.cos(elevation) * Math.cos(azimuth),
    );
    const changed = () => invalidate();
    controls.update();
    controls.addEventListener("change", changed);
    invalidate();
    return () => {
      controls.removeEventListener("change", changed);
      controls.dispose();
    };
  }, [
    camera,
    gl,
    invalidate,
    azimuth,
    elevation,
    distance,
    targetX,
    targetY,
    targetZ,
    interactive,
    viewKey,
  ]);
  return null;
}
export function Model({ url, scale = 1 }: { url: string; scale?: number }) {
  const { scene } = useLoader(GLTFLoader, url);
  const instance = useMemo(() => clone(scene), [scene]);
  return <primitive object={instance} scale={scale} dispose={null} />;
}
export function EnvironmentMap({
  url,
  background = false,
}: {
  url: string;
  background?: boolean;
}) {
  const hdr = useLoader(HDRLoader, url),
    { scene, invalidate } = useThree();
  useEffect(() => {
    const map = hdr.clone();
    map.mapping = EquirectangularReflectionMapping;
    map.needsUpdate = true;
    const old = scene.environment,
      oldBackground = scene.background;
    scene.environment = map;
    if (background) scene.background = map;
    invalidate();
    return () => {
      if (scene.environment === map) scene.environment = old;
      if (background && scene.background === map)
        scene.background = oldBackground;
      map.dispose();
      invalidate();
    };
  }, [hdr, scene, background, invalidate]);
  return null;
}
export type RenderSample = {
  frameMs: number;
  drawCalls: number;
  triangles: number;
};
export function FrameMonitor({
  onSample,
}: {
  onSample: (sample: RenderSample) => void;
}) {
  const last = useRef<number | null>(null),
    total = useRef(0),
    count = useRef(0);
  useFrame(({ gl }, dt) => {
    if (dt <= 0 || dt > 0.2) {
      total.current = 0;
      count.current = 0;
      last.current = null;
      return;
    }
    total.current += dt;
    count.current++;
    if (last.current === null) last.current = performance.now();
    if (performance.now() - last.current >= 500) {
      onSample({
        frameMs: (1000 * total.current) / count.current,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      });
      last.current = null;
      total.current = 0;
      count.current = 0;
    }
  });
  return null;
}
export function ParticleCloud({
  count = 1000,
  progress = 0,
  color = "#347fb1",
}: {
  count?: number;
  progress?: number;
  color?: string;
}) {
  const arrays = useMemo(() => {
    const n = Math.max(1, Math.min(100000, Math.floor(count) || 1)),
      positions = new Float32Array(n * 3),
      scatter = new Float32Array(n * 3);
    let seed = 12345;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < n; i++) {
      const y = (2 * (i + 0.5)) / n - 1,
        r = Math.sqrt(1 - y * y),
        angle = i * 2.39996323;
      positions.set([Math.cos(angle) * r, y, Math.sin(angle) * r], 3 * i);
      scatter.set(
        [(random() - 0.5) * 3, (random() - 0.5) * 3, (random() - 0.5) * 3],
        3 * i,
      );
    }
    return { positions, scatter };
  }, [count]);
  const material = useMemo(() => createParticleMaterial(color), [color]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    material.uniforms.uProgress.value = Math.min(1, Math.max(0, progress));
    invalidate();
  }, [material, progress, invalidate]);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[arrays.positions, 3]}
        />
        <bufferAttribute
          attach="attributes-scatter"
          args={[arrays.scatter, 3]}
        />
      </bufferGeometry>
      <primitive object={material} attach="material" />
    </points>
  );
}
