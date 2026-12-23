"use client";
import { useInView } from "@/hooks/useInView";
import { cx } from "@/lib/utils";

/** Wrapper that flips `.is-in` when scrolled into view. Children use .mask / .fade-up. */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  threshold,
  ...rest
}: {
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
  threshold?: number;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useInView<HTMLElement>(threshold);
  return (
    <Tag ref={ref} className={cx(className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Line-masked heading: each line slides up from behind a mask. */
export function MaskLines({ lines, className, as: Tag = "h2" }: { lines: React.ReactNode[]; className?: string; as?: React.ElementType }) {
  return (
    <Reveal as={Tag} className={className}>
      {lines.map((l, i) => (
        <span className="mask" key={i} style={{ "--i": i } as React.CSSProperties}>
          <span className="mask-in">{l}</span>
        </span>
      ))}
    </Reveal>
  );
}
