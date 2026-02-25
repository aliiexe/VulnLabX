"use client";

import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <footer className="shrink-0 border-t border-white/5 bg-surface/50 px-4 py-4 sm:px-6">
      <p className="text-center text-xs text-text-secondary sm:text-left">
        For educational use only. Do not deploy vulnerable pages to production.
      </p>
    </footer>
  );
}
