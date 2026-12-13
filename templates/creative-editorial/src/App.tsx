import { useState } from "react";
import { AnimatedText, Reveal, PageTransition } from "@webstudio/animations";
import { Button, Dialog } from "@webstudio/ui-components";
const sections = [
  [
    "Composition",
    "A wide opening gives the photograph room. The narrower text column sets the reading pace.",
  ],
  [
    "Sequence",
    "Change the scale between adjacent sections to guide the eye through a story.",
  ],
];
export function App() {
  const [index, setIndex] = useState(0);
  return (
    <main className="ws-container ws-stack editorial">
      <h1 className="ws-title">
        <AnimatedText text="Editorial notebook" />
      </h1>
      <Reveal>
        <PageTransition pageKey={String(index)}>
          <article>
            <h2>{sections[index][0]}</h2>
            <p className="ws-prose">{sections[index][1]}</p>
          </article>
        </PageTransition>
      </Reveal>
      <div className="controls">
        <Button onClick={() => setIndex(1 - index)}>Next section</Button>
        <Dialog
          trigger="Contents"
          title="Contents"
          description="Sections in this notebook"
        >
          <ol>
            {sections.map(([title]) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
        </Dialog>
      </div>
    </main>
  );
}
