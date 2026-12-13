import {
  SceneCanvas,
  CameraRig,
  StudioLights,
} from "@webstudio/three-d-components";

export default function ProductScene({ detail }: { detail: boolean }) {
  return (
    <SceneCanvas label="Studio product view">
      <CameraRig
        azimuth={detail ? 1 : 0.5}
        distance={detail ? 3.4 : 5}
        interactive={false}
      />
      <StudioLights />
      <mesh rotation={[0.25, 0.55, 0.1]}>
        <torusGeometry args={[0.85, 0.24, 32, 80]} />
        <meshStandardMaterial
          color="#bfa783"
          roughness={0.26}
          metalness={0.45}
        />
      </mesh>
    </SceneCanvas>
  );
}
