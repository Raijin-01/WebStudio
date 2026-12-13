import {
  Component,
  Suspense,
  useEffect,
  useState,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { FrameMonitor } from "@webstudio/three-d-components";
import { useReducedMotion } from "@webstudio/ui-components/preferences";
import {
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Spherical,
  Vector3,
} from "three";
import type { ComponentRef, ReactNode } from "react";
import { gsap } from "gsap";
import { places, type Command, type Mode, type View } from "./places";

type Props = {
  mode: Mode;
  low: boolean;
  view: View;
  command: Command | null;
  onSelect: (id: number) => void;
  onReady: () => void;
};
const lights = {
  Day: {
    sky: "#edf3ff",
    floor: "#c3b9ac",
    key: "#fff0d8",
    strength: 2.65,
    fill: 1.72,
    sun: [-16, 27, 14],
    glow: 0,
  },
  Sunset: {
    sky: "#ffdcc0",
    floor: "#afa0ad",
    key: "#ffac68",
    strength: 3.25,
    fill: 1.14,
    sun: [-23, 12, 7],
    glow: 0.33,
  },
  Night: {
    sky: "#a3bce6",
    floor: "#646e86",
    key: "#b6d1ff",
    strength: 1.1,
    fill: 0.66,
    sun: [-14, 20, -12],
    glow: 1.72,
  },
};
function Camera({ view, command }: { view: View; command: Command | null }) {
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, size, invalidate, gl } = useThree();
  const reduce = useReducedMotion();
  const first = useRef(true),
    tween = useRef<gsap.core.Tween | null>(null);
  const stop = () => {
    tween.current?.kill();
    tween.current = null;
  };
  useLayoutEffect(() => {
    const controls = ref.current;
    if (!controls || !(camera instanceof PerspectiveCamera)) return;
    const overview = view.type === "overview",
      street = view.type === "street";
    const subject = places[view.index];
    const dest = overview
      ? new Vector3(0, 1.85, 0)
      : street
        ? new Vector3(-2.7, 2.0, 5.85)
        : new Vector3(...subject.at);
    const aspect = size.width / size.height;
    camera.fov = overview ? 28 : 40;
    camera.updateProjectionMatrix();
    const tangent = Math.tan((camera.fov * Math.PI) / 360);
    const dist = overview
      ? Math.max(13.5 / tangent, 19.65 / (tangent * aspect))
      : street
        ? 15.6
        : Math.max(12.6, 9.1 / aspect);
    const dir = overview
      ? new Vector3(0.86, 0.78, 1.18)
      : street
        ? new Vector3(0.91, 0.23, 0.92)
        : new Vector3(0.57, 0.32, 1);
    const end = dest.clone().add(dir.normalize().multiplyScalar(dist));
    if (first.current) {
      camera.position.copy(end).add(new Vector3(7, 6, 2));
      controls.target.copy(dest);
      first.current = false;
    }
    const start = camera.position.clone(),
      target = controls.target.clone();
    stop();
    const state = { t: 0 };
    const update = () => {
      camera.position.lerpVectors(start, end, state.t);
      controls.target.lerpVectors(target, dest, state.t);
      controls.update();
      invalidate();
    };
    if (reduce) {
      state.t = 1;
      update();
    } else
      tween.current = gsap.to(state, {
        t: 1,
        duration: 1.18,
        ease: "power3.inOut",
        onUpdate: update,
      });
    return stop;
  }, [view, size.width, size.height, camera, invalidate, reduce]);
  useEffect(() => {
    const controls = ref.current;
    if (!controls || !command) return;
    stop();
    const offset = camera.position.clone().sub(controls.target);
    const s = new Spherical().setFromVector3(offset);
    const t = command.type;
    if (t.startsWith("pan")) {
      const axis = t === "panLeft" || t === "panRight" ? 0 : 1;
      const shift = new Vector3()
        .setFromMatrixColumn(camera.matrix, axis)
        .multiplyScalar(t === "panLeft" || t === "panDown" ? -1 : 1);
      controls.target.add(shift);
    } else if (t === "zoomIn" || t === "zoomOut")
      s.radius = Math.max(
        4,
        Math.min(155, s.radius * (t === "zoomIn" ? 0.82 : 1.22)),
      );
    else if (t === "left" || t === "right")
      s.theta += t === "left" ? -0.16 : 0.16;
    else s.phi += t === "up" ? -0.12 : 0.12;
    camera.position
      .copy(controls.target)
      .add(new Vector3().setFromSpherical(s));
    controls.update();
    invalidate();
  }, [camera, command, invalidate]);
  useEffect(() => {
    const el = gl.domElement;
    const interrupt = () => stop();
    el.addEventListener("pointerdown", interrupt);
    el.addEventListener("wheel", interrupt);
    return () => {
      el.removeEventListener("pointerdown", interrupt);
      el.removeEventListener("wheel", interrupt);
    };
  }, [gl]);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping={!reduce}
      dampingFactor={0.12}
      minDistance={4}
      maxDistance={155}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI * 0.487}
      onChange={() => ref.current?.target.clampLength(0, 17)}
      rotateSpeed={0.66}
      panSpeed={0.62}
    />
  );
}
function Neighborhood({ mode, low, onSelect, onReady }: Props) {
  const { scene } = useGLTF("/models/yanaka.glb", "/draco/");
  const { gl, invalidate } = useThree();
  const light = useRef<DirectionalLight>(null);
  const reduce = useReducedMotion(),
    time = useRef({ value: 0 });
  const instance = useMemo(() => {
    const model = scene.clone(true);
    model.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      const material = (obj.material as MeshStandardMaterial).clone();
      obj.material = material;
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.name.startsWith("Canopy")) {
        material.onBeforeCompile = (shader) => {
          shader.uniforms.uWind = time.current;
          shader.vertexShader =
            "uniform float uWind;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
             #ifdef USE_INSTANCING
               vec3 treePosition = instanceMatrix[3].xyz;
               transformed.x += .045 * sin(uWind * 1.2 + treePosition.x * .47 + treePosition.z * .51);
             #endif`,
            );
        };
      } else if (material.name.includes("Surface")) {
        // Fine surface grain fades below a screen pixel to keep distant roofs stable.
        material.onBeforeCompile = (shader) => {
          shader.vertexShader =
            "varying vec3 vSurface;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\n vSurface = position;",
            );
          shader.fragmentShader =
            "varying vec3 vSurface;\n" +
            shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
             vec3 cell = fract(floor(vSurface * 65.) * vec3(.1031,.11369,.13787));
             cell += dot(cell,cell.yzx+19.19);
             float grain = fract((cell.x+cell.y)*cell.z)-.5;
             float visible = 1.-smoothstep(.012,.055,length(fwidth(vSurface)));
             diffuseColor.rgb *= 1.+.23*grain*visible;`,
            );
        };
      }
    });
    return model;
  }, [scene]);
  useEffect(
    () => () => {
      instance.traverse((obj) => {
        if (obj instanceof Mesh)
          (obj.material as MeshStandardMaterial).dispose();
      });
    },
    [instance],
  );
  useEffect(() => {
    const p = lights[mode];
    instance.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      const m = obj.material as MeshStandardMaterial;
      if (
        m.name.includes("Window glass") ||
        m.name.includes("Lamp lenses") ||
        /Window_glass|Lamp_lenses/.test(obj.name)
      ) {
        m.emissive.set("#ffbf6a");
        m.emissiveIntensity = p.glow * (m.name.includes("Lamp") ? 1.7 : 1);
      }
    });
    gl.shadowMap.enabled = !low;
    gl.shadowMap.type = PCFShadowMap;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [instance, mode, low, gl, invalidate]);
  useEffect(() => {
    onReady();
  }, [onReady]);
  useFrame((_, dt) => {
    if (!reduce && !low) time.current.value += Math.min(dt, 0.09);
  });
  const pick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 5) return;
    const id = Number(event.object.name.slice(0, 2));
    if (id >= 1 && id <= places.length) {
      event.stopPropagation();
      onSelect(id - 1);
    }
  };
  const p = lights[mode];
  return (
    <>
      <hemisphereLight args={[p.sky, p.floor, p.fill]} />
      <directionalLight
        ref={light}
        position={p.sun as [number, number, number]}
        color={p.key}
        intensity={p.strength}
        castShadow={!low}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-21}
        shadow-camera-right={21}
        shadow-camera-top={21}
        shadow-camera-bottom={-21}
        shadow-camera-near={0.5}
        shadow-camera-far={90}
        shadow-normalBias={0.025}
        shadow-bias={-0.00025}
      />
      <primitive object={instance} onClick={pick} dispose={null} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.265, 0]}>
        <planeGeometry args={[39, 32]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={{ color: { value: new Color("#554938") } }}
          vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader="varying vec2 vUv;uniform vec3 color;void main(){vec2 p=abs(vUv-.5)*vec2(39.,32.)-vec2(12.9,9.6);float d=length(max(p,0.));gl_FragColor=vec4(color,.24*exp(-d*d*.27));}"
        />
      </mesh>
      {mode === "Night" &&
        !low &&
        [
          [2.97, 5.3, 8.82],
          [-5.05, 6.5, -0.76],
          [12.54, 5.8, -0.74],
        ].map((pos, i) => (
          <pointLight
            key={i}
            position={pos as [number, number, number]}
            color="#ffb45a"
            intensity={22}
            distance={10}
            decay={2}
          />
        ))}
      <FrameMonitor
        onSample={({ drawCalls, triangles }) => {
          gl.domElement.dataset.calls = String(drawCalls);
          gl.domElement.dataset.triangles = String(triangles);
        }}
      />
    </>
  );
}
const fallback = (
  <p className="unavailable">
    The 3D viewer requires WebGL 2. Open the field guide to explore all six
    buildings.
  </p>
);
class ViewerBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? fallback : this.props.children;
  }
}
export default function WorldScene(props: Props) {
  const reduce = useReducedMotion();
  const [available] = useState(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(probe);
  });
  if (!available) return fallback;
  return (
    <ViewerBoundary>
      <Canvas
        aria-label="Interactive architectural model of Yanaka"
        dpr={props.low ? 0.84 : [1, 1.6]}
        frameloop={props.low || reduce ? "demand" : "always"}
        camera={{ position: [36, 28, 44], fov: 28, near: 0.1, far: 220 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        fallback={fallback}
      >
        <Suspense fallback={null}>
          <Neighborhood {...props} />
          <Camera view={props.view} command={props.command} />
        </Suspense>
      </Canvas>
    </ViewerBoundary>
  );
}
