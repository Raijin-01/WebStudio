import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SceneCanvas } from "@webstudio/three-d-components";
import { createReactor } from "./reactor";

export type SceneProps = {
  low: boolean;
  reduced: boolean;
  scattered: boolean;
  pulse: number;
  active: boolean;
  cutaway?: number;
  onReady: () => void;
};
function Model({
  low,
  reduced,
  scattered,
  pulse,
  active,
  cutaway,
  onReady,
}: SceneProps) {
  const rig = useMemo(() => createReactor(low), [low]);
  const { gl, scene, camera, invalidate, setDpr, size } = useThree();
  const energy = useRef(0),
    phase = useRef(0),
    loss = useRef(0);
  const lastPulse = useRef(pulse);
  const wave = useRef<T.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const keyboardAngle = useRef(0);
  const closeShot = cutaway === undefined;
  const distance = useRef(7);
  useEffect(() => {
    const canvas = gl.domElement;
    const move = (event: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.current = {
        x: ((event.clientX - r.left) / r.width) * 2 - 1,
        y: ((event.clientY - r.top) / r.height) * 2 - 1,
      };
      invalidate();
    };
    const leave = () => {
      pointer.current = { x: 0, y: 0 };
      invalidate();
    };
    const orbit = (event: Event) => {
      keyboardAngle.current += (event as CustomEvent<number>).detail * 0.22;
      invalidate();
    };
    canvas.addEventListener("orbitstep", orbit);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      canvas.removeEventListener("orbitstep", orbit);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [gl, invalidate]);
  useLayoutEffect(() => {
    const room = new RoomEnvironment();
    const gen = new T.PMREMGenerator(gl);
    const reflection = gen.fromScene(room, 0.025, 0.1, 100, { size: 64 });
    scene.environment = reflection.texture;
    scene.environmentIntensity = 1.08;
    room.dispose();
    gen.dispose();
    return () => {
      scene.environment = null;
      reflection.dispose();
    };
  }, [gl, scene]);
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const cam = camera as T.PerspectiveCamera;
    cam.fov = 33;
    cam.near = 0.1;
    cam.far = 30;
    distance.current = (closeShot ? 6.9 : 8.6) / Math.min(1, aspect);
    cam.position.set(0, 0, distance.current);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    invalidate();
  }, [size, camera, closeShot, invalidate]);
  useEffect(() => {
    setDpr(low ? 0.82 : Math.min(window.devicePixelRatio, 1.45));
    invalidate();
  }, [setDpr, low, invalidate]);
  useEffect(() => () => rig.dispose(), [rig]);
  useEffect(() => {
    if (pulse !== lastPulse.current) {
      lastPulse.current = pulse;
      energy.current = 1;
    }
    invalidate();
  }, [pulse, scattered, reduced, cutaway, active, invalidate]);
  useEffect(() => {
    onReady();
  }, [onReady]);
  useFrame((_, dt) => {
    if (!active) return;
    const delta = Math.min(dt, 0.07);
    if (!reduced) phase.current += delta;
    else energy.current = 0;
    const t = phase.current;
    const blend = reduced ? 1 : 1 - Math.exp(-delta * 4.8);
    loss.current = T.MathUtils.lerp(loss.current, scattered ? 1 : 0, blend);
    const v = loss.current;
    const targetX = cutaway === undefined ? -0.2 : -0.31;
    const targetY = cutaway === undefined ? -0.6 : -1.06;
    const px = reduced ? 0 : pointer.current.x * 0.29,
      py = reduced ? 0 : pointer.current.y * 0.2;
    camera.position.x = T.MathUtils.lerp(camera.position.x, px * 0.48, blend);
    camera.position.z = T.MathUtils.lerp(
      camera.position.z,
      distance.current + (reduced ? 0 : v * 0.88 - energy.current * 0.18),
      blend,
    );
    camera.lookAt(0, 0, 0);
    rig.root.rotation.x = T.MathUtils.lerp(
      rig.root.rotation.x,
      targetX + py,
      blend,
    );
    rig.root.rotation.y = T.MathUtils.lerp(
      rig.root.rotation.y,
      targetY + px + keyboardAngle.current,
      blend,
    );
    rig.root.rotation.z = cutaway === undefined ? -0.32 : -0.42;
    rig.root.position.y = reduced ? 0 : Math.sin(t * 0.56) * 0.028;
    rig.root.scale.setScalar(1 + energy.current * 0.033);
    rig.groups.forEach((group, i) => {
      group.rotation.z = t * [0.035, -0.047, 0.104, -0.085][i];
      rig.pm.uniforms.angles.value.setComponent(i, group.rotation.z);
      group.position.z = (cutaway ?? 0) * (i - 1.5) * 0.9;
      group.visible = v < 0.995;
    });
    rig.dissolve.value = Math.max(0, Math.min(1, (v - 0.03) * 1.05));
    rig.iris.uniforms.energy.value = energy.current;
    rig.iris.visible = v < 0.5;
    rig.glowMaterial.opacity = (1 - v) * (0.78 + 0.2 * energy.current);
    rig.cloud.visible = v > 0.002;
    rig.pm.uniforms.uProgress.value = v;
    rig.pm.uniforms.opacity.value = Math.min(1, v * 3);
    if (wave.current) {
      wave.current.visible = energy.current > 0.01 && !reduced;
      wave.current.scale.setScalar(0.42 + (1 - energy.current) * 2.25);
      (wave.current.material as T.MeshBasicMaterial).opacity =
        energy.current * 0.75;
    }
    energy.current = reduced ? 0 : Math.max(0, energy.current - delta * 0.8);
    const canvas = gl.domElement;
    canvas.dataset.phase =
      v > 0.99 ? "dispersed" : v < 0.01 ? "assembled" : "transition";
    canvas.dataset.pose = rig.root.rotation.y.toFixed(3);
    canvas.dataset.explode = String(cutaway ?? 0);
    canvas.dataset.calls = String(gl.info.render.calls);
    canvas.dataset.triangles = String(gl.info.render.triangles);
    canvas.dataset.frame = String(gl.info.render.frame);
    const settling =
      Math.abs(rig.root.rotation.y - targetY - px - keyboardAngle.current) +
        Math.abs(rig.root.rotation.x - targetX - py) >
      0.001;
    if (!reduced && active && (closeShot || settling || energy.current > 0))
      invalidate();
  });
  useLayoutEffect(() => {
    rig.root.rotation.set(
      closeShot ? -0.2 : -0.31,
      closeShot ? -0.6 : -1.06,
      -0.32,
    );
  }, [rig, closeShot]);
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3, 5, 4]} intensity={3.2} color="#f6f3ef" />
      <directionalLight position={[4, 1, -2]} intensity={4.8} color="#ff3340" />
      <directionalLight position={[1, -3, 2]} intensity={1.4} color="#a2b1cb" />
      <primitive object={rig.root} />
      <mesh ref={wave} position={[0, 0, 1.6]} visible={false}>
        <ringGeometry args={[0.975, 1, 96]} />
        <meshBasicMaterial
          transparent
          depthWrite={false}
          color="#ff4155"
          toneMapped={false}
          blending={T.AdditiveBlending}
        />
      </mesh>
    </>
  );
}
export default function MaterialScene(props: SceneProps) {
  return (
    <SceneCanvas
      height="100%"
      label={
        props.cutaway === undefined
          ? "Reactor visualization"
          : "Exploded reactor visualization"
      }
      fallback={<span className="fallback-message">Schematic mode</span>}
    >
      <Model {...props} />
    </SceneCanvas>
  );
}
