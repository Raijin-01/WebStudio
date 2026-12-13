import {
  SceneCanvas,
  StudioLights,
  CameraRig,
} from "@webstudio/three-d-components";

export default function WorldScene({
  stops,
  place,
  onSelect,
}: {
  stops: readonly { name: string; x: number; z: number }[];
  place: number;
  onSelect: (place: number) => void;
}) {
  const active = stops[place];
  return (
    <SceneCanvas label="Three-landmark environment">
      <StudioLights />
      <CameraRig
        targetX={active.x}
        targetZ={active.z}
        distance={6}
        elevation={0.53}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#bad3b7" />
      </mesh>
      {stops.map((s, i) => (
        <mesh
          key={s.name}
          position={[s.x, 0.65 + i * 0.2, s.z]}
          onClick={() => onSelect(i)}
        >
          <cylinderGeometry args={[0.55, 0.85, 1.3 + i * 0.4, 4 + i * 2]} />
          <meshStandardMaterial color={i === place ? "#b75436" : "#516876"} />
        </mesh>
      ))}
    </SceneCanvas>
  );
}
