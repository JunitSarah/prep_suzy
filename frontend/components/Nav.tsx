"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Bubble";
import { wrap } from "@/components/ui";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/resume", label: "Resume" },
  { href: "/practice", label: "Practice" },
  { href: "/history", label: "History" },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const onProfile = isActive("/profile");

  return (
    <header className="border-b border-rule bg-ink">
      <nav
        className={`${wrap} flex flex-wrap items-center gap-x-10 pt-2 sm:min-h-[76px] sm:pt-0`}
        aria-label="Main"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 font-display text-2xl font-bold text-white"
        >
          <Logo />
          Prep Suzy
        </Link>

        <div className="order-3 flex w-full justify-between gap-x-3 sm:order-none sm:w-auto sm:gap-x-7">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-12 items-center border-b-[3px] ${
                  active
                    ? "border-tangerine font-semibold text-white"
                    : "border-transparent font-medium text-[#b9bcc8] hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/profile"
          aria-current={onProfile ? "page" : undefined}
          className={`ml-auto inline-flex min-h-12 items-center gap-2.5 font-medium ${
            onProfile ? "text-white" : "text-[#b9bcc8] hover:text-white"
          }`}
        >
          <span
            className={`flex size-9 items-center justify-center rounded-full bg-[#5b73ff] text-ink ${
              onProfile ? "ring-3 ring-tangerine" : ""
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
              <circle cx="10" cy="6.5" r="3.5" />
              <path d="M3 17.5a7 7 0 0 1 14 0Z" />
            </svg>
          </span>
          Profile
        </Link>
      </nav>
    </header>
  );
}

function NavContent() {
  return <NavLinks pathname={usePathname()} />;
}

export default function Nav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <NavContent />
    </Suspense>
  );
}
