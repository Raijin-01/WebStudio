import {
  Children,
  useEffect,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotion } from "@webstudio/ui-components/preferences";

export function useSmoothScroll(enabled = true) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!enabled || reduce) return;
    const scroll = new Lenis({ autoRaf: true, anchors: true });
    return () => scroll.destroy();
  }, [enabled, reduce]);
}
export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={reduce ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduce ? 0 : 0.25, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}
export function Stagger({
  children,
  interval = 0.045,
}: {
  children: ReactNode;
  interval?: number;
}) {
  return (
    <div>
      {Children.map(children, (child, i) => (
        <Reveal delay={i * interval}>{child}</Reveal>
      ))}
    </div>
  );
}
export function AnimatedText({ text }: { text: string }) {
  const reduce = useReducedMotion();
  return (
    <span>
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {text}
      </span>
      <span aria-hidden="true">
        {text.split(/(\s+)/u).map((word, i) =>
          /^\s+$/u.test(word) ? (
            word
          ) : (
            <motion.span
              key={i}
              style={{ display: "inline-block" }}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.18,
                delay: reduce ? 0 : Math.min(i * 0.025, 0.35),
              }}
            >
              {word}
            </motion.span>
          ),
        )}
      </span>
    </span>
  );
}
export function MagneticButton({
  children,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const reduce = useReducedMotion(),
    x = useSpring(0),
    y = useSpring(0);
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <button
      type={type}
      {...props}
      onPointerMove={(e) => {
        props.onPointerMove?.(e);
        if (
          reduce ||
          e.pointerType !== "mouse" ||
          !matchMedia("(hover:hover)").matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.18);
        y.set((e.clientY - r.top - r.height / 2) * 0.18);
      }}
      onPointerLeave={(e) => {
        props.onPointerLeave?.(e);
        reset();
      }}
    >
      <motion.span
        style={{
          display: "inline-block",
          x: reduce ? 0 : x,
          y: reduce ? 0 : y,
        }}
      >
        {children}
      </motion.span>
    </button>
  );
}
export function Parallax({
  children,
  distance = 24,
}: {
  children: ReactNode;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  return (
    <div ref={ref}>
      <motion.div style={{ y: reduce ? 0 : y }}>{children}</motion.div>
    </div>
  );
}
export function PageTransition({
  pageKey,
  children,
}: {
  pageKey: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={pageKey}
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: reduce ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.15 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
export function SpringFeedback({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      style={{ display: "inline-block" }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      {children}
    </motion.span>
  );
}
