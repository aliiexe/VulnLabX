"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";

export function LandingHeader() {
  const { isSignedIn } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/academy", label: "Academy" },
    { href: "/rooms", label: "Labs" },
    { href: "/how-it-works", label: "How it works" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold text-text-primary">
          <span className="text-accent">VulnLabX</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              {label}
            </Link>
          ))}
          {isSignedIn ? (
            <>
              <Link href="/profile" className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary">
                Profile
              </Link>
              <Link href="/dashboard" className="btn-primary rounded-lg px-4 py-2 text-sm">
                Dashboard
              </Link>
            </>
          ) : (
            <Link href="/sign-in" className="btn-primary rounded-lg px-4 py-2 text-sm">
              Sign in
            </Link>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-text-primary hover:bg-white/5 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/5 bg-surface-elevated md:hidden">
          <nav className="flex flex-col gap-0 px-4 py-3">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/5 hover:text-text-primary"
              >
                {label}
              </Link>
            ))}
            <div className="mt-2 border-t border-white/5 pt-3">
              {isSignedIn ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-text-secondary hover:bg-white/5 hover:text-text-primary"
                  >
                    Profile
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary mt-2 block w-full rounded-lg px-4 py-3 text-center text-sm"
                  >
                    Dashboard
                  </Link>
                </>
              ) : (
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary block w-full rounded-lg px-4 py-3 text-center text-sm"
                >
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
