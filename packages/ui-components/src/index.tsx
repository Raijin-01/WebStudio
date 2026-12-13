import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Dialog as RadixDialog } from "radix-ui";

export { useReducedMotion } from "./preferences";
export function Button({
  type = "button",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`ws-button ${className}`} {...props} />;
}
export function Dialog({
  trigger,
  title,
  description,
  children,
}: {
  trigger: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <RadixDialog.Root>
      <RadixDialog.Trigger asChild>
        <Button>{trigger}</Button>
      </RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="ws-overlay" />
        <RadixDialog.Content data-lenis-prevent="" className="ws-dialog">
          <RadixDialog.Title>{title}</RadixDialog.Title>
          <RadixDialog.Description>{description}</RadixDialog.Description>
          {children}
          <RadixDialog.Close asChild>
            <Button>Close</Button>
          </RadixDialog.Close>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
export function Navigation({
  links,
  label = "Main",
}: {
  links: readonly { href: string; label: string; current?: boolean }[];
  label?: string;
}) {
  const id = useId(),
    trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <nav
      aria-label={label}
      className="ws-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="ws-button ws-menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        Menu
      </button>
      <ul id={id} data-open={open}>
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              aria-current={link.current ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
export function CardLink({
  className = "",
  ...props
}: ComponentProps<"a"> & { href: string }) {
  return <a {...props} className={`ws-card ${className}`} />;
}
export function LoadingIndicator({ label = "Loading" }: { label?: string }) {
  return (
    <span role="status" className="ws-loading">
      <span aria-hidden="true" />
      {label}
    </span>
  );
}
export function CustomCursor() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const hide = () => {
      el.hidden = true;
    };
    const move = (e: PointerEvent) => {
      if (!media.matches || e.pointerType !== "mouse") {
        hide();
        return;
      }
      el.hidden = false;
      el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    };
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, []);
  return <span aria-hidden="true" hidden className="ws-cursor" ref={ref} />;
}
