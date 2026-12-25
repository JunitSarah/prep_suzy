import type { ReactNode } from "react";

const OUTLINE =
  "M24 10H96a14 14 0 0 1 14 14V78a14 14 0 0 1-14 14H56L34 112V92H24a14 14 0 0 1-14-14V24a14 14 0 0 1 14-14Z";

export type BadgeKind = "technical" | "hr" | "project";

export const BUBBLE_COLORS: Record<string, string> = {
  technical: "var(--color-sky)",
  hr: "var(--color-tangerine)",
  project: "var(--color-mint)",
};

export function Bubble({ color, size = 24, children }: { color: string; size?: number; children?: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="shrink-0">
      <path d={OUTLINE} fill={color} />
      {children}
    </svg>
  );
}

export function Logo() {
  return (
    <Bubble color="var(--color-tangerine)" size={30}>
      <circle cx="42" cy="51" r="9" fill="var(--color-ink)" />
      <circle cx="78" cy="51" r="9" fill="var(--color-ink)" />
    </Bubble>
  );
}

// Outlined badge for dark backgrounds.
export function TopicBadge({ kind, className }: { kind: BadgeKind; className?: string }) {
  const color = BUBBLE_COLORS[kind];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={`shrink-0 ${className ?? ""}`}>
      <path d={OUTLINE} fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round" />
      {kind === "technical" && (
        <>
          <path d="M36 36v30c0 6 11 10 24 10s24-4 24-10V36" fill={color} />
          <path d="M36 51c0 6 11 10 24 10s24-4 24-10" fill="none" stroke="var(--color-ink)" strokeWidth="4" />
          <ellipse cx="60" cy="36" rx="24" ry="10" fill="#fff" />
        </>
      )}
      {kind === "hr" && (
        <>
          <circle cx="46" cy="40" r="11" fill="#fff" />
          <path d="M27 76a19 19 0 0 1 38 0Z" fill="#fff" />
          <circle cx="76" cy="40" r="11" fill={color} />
          <path d="M57 76a19 19 0 0 1 38 0Z" fill={color} />
        </>
      )}
      {kind === "project" && (
        <>
          <path d="M60 24 88 38 60 52 32 38Z" fill="#fff" />
          <path d="M32 46 60 60 88 46V54L60 68 32 54Z" fill={color} />
          <path d="M32 62 60 76 88 62V68L60 82 32 68Z" fill="#fff" />
        </>
      )}
    </svg>
  );
}
