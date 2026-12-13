import { lazy, Suspense, useState } from "react";
import { Button, LoadingIndicator } from "@webstudio/ui-components";
const ProductScene = lazy(() => import("./ProductScene"));
export function App() {
  const [detail, setDetail] = useState(false);
  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">Product study</h1>
      <Suspense
        fallback={
          <div style={{ height: "clamp(16rem,50vh,34rem)" }}>
            <LoadingIndicator label="Loading preview" />
          </div>
        }
      >
        <ProductScene detail={detail} />
      </Suspense>
      <div>
        <Button aria-pressed={detail} onClick={() => setDetail(!detail)}>
          Detail view
        </Button>
      </div>
    </main>
  );
}
