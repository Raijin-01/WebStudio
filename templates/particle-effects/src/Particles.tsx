import {
  SceneCanvas,
  CameraRig,
  ParticleCloud,
} from "@webstudio/three-d-components";

export default function Particles({ progress }: { progress: number }) {
  return (
    <SceneCanvas label="Particle sphere preview">
      <CameraRig distance={5.5} />
      <ParticleCloud progress={progress} />
    </SceneCanvas>
  );
}
