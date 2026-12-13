import { useMemo, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { createSurfaceMaterial, type SurfaceEffect } from "@webstudio/shaders";
import { SceneCanvas, CameraRig } from "@webstudio/three-d-components";
function Surface({
  effect,
  amount,
}: {
  effect: SurfaceEffect;
  amount: number;
}) {
  const mat = useMemo(() => createSurfaceMaterial(effect), [effect]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    mat.uniforms.uTime.value = amount * 3;
    mat.uniforms.uProgress.value = amount;
    mat.uniforms.uStrength.value = 0.1 + amount * 0.65;
    invalidate();
  }, [mat, amount, invalidate]);
  return (
    <mesh
      onPointerMove={(e) => {
        if (e.uv) {
          mat.uniforms.uPointer.value.copy(e.uv);
          invalidate();
        }
      }}
    >
      <sphereGeometry args={[1.15, 64, 40]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

export default function MaterialScene({
  effect,
  amount,
  angle,
}: {
  effect: SurfaceEffect;
  amount: number;
  angle: number;
}) {
  return (
    <SceneCanvas label="Interactive material preview">
      <CameraRig azimuth={angle} />
      <Surface effect={effect} amount={amount} />
    </SceneCanvas>
  );
}
