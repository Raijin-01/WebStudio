import { useState } from "react";
import { createRoot } from "react-dom/client";
import { useFrame } from "@react-three/fiber";
import { CustomCursor, LoadingIndicator } from "@webstudio/ui-components";
import "@webstudio/ui-components/styles.css";
import {
  MagneticButton,
  Parallax,
  SpringFeedback,
  Stagger,
  useSmoothScroll,
} from "@webstudio/animations";
import {
  EnvironmentMap,
  FrameMonitor,
  Model,
  SceneCanvas,
  type RenderSample,
} from "@webstudio/three-d-components";

function LoadedAssets({ onReady }: { onReady: () => void }) {
  useFrame(({ scene }) => {
    if (scene.environment && scene.getObjectByName("FixtureTriangle"))
      onReady();
  });
  return null;
}
function Fixture() {
  useSmoothScroll();
  const [ready, setReady] = useState(false),
    [sample, setSample] = useState<RenderSample>();
  return (
    <main>
      <h1>Shared foundations</h1>
      <CustomCursor />
      <LoadingIndicator label="Working" />
      <MagneticButton style={{ width: 170, height: 48 }}>
        Magnetic control
      </MagneticButton>
      <SpringFeedback>
        <button type="button">Press feedback</button>
      </SpringFeedback>
      <SceneCanvas
        label="Local assets"
        height="180px"
        continuous
        fallback="WebGL unavailable"
      >
        <Model url="/triangle.glb" />
        <EnvironmentMap url="/light.hdr" />
        <LoadedAssets onReady={() => setReady(true)} />
        <FrameMonitor onSample={setSample} />
      </SceneCanvas>
      <output aria-label="Model and lighting">
        {ready ? "Ready" : "Pending"}
      </output>
      <output aria-label="Draw calls">{sample?.drawCalls ?? 0}</output>
      <div style={{ height: "110vh" }} />
      <Parallax distance={30}>
        <p>Parallax subject</p>
      </Parallax>
      <Stagger>
        <p>First reveal</p>
        <p>Second reveal</p>
      </Stagger>
      <div style={{ height: "80vh" }} />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
