"use client";
import Link from "next/link";
import { useTransitionNav } from "./TransitionProvider";

/** Next <Link> that routes through the transition layer. Modifier-clicks behave natively. */
export function TLink({
  href,
  label,
  fromRect,
  onClick,
  children,
  ...rest
}: Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Text to show on the curtain. */
  label?: string;
  /** Grow the curtain from the clicked element's bounding box. */
  fromRect?: boolean | React.RefObject<HTMLElement | null>;
}) {
  const { go } = useTransitionNav();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (/^(https?:|mailto:|tel:)/.test(href)) return;
        e.preventDefault();
        let rect: DOMRect | undefined;
        if (fromRect) {
          const target = typeof fromRect === "object" ? fromRect.current : (e.currentTarget as HTMLElement);
          rect = target?.getBoundingClientRect();
        }
        go(href, { rect, label });
      }}
    >
      {children}
    </Link>
  );
}
