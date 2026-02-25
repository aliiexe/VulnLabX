"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const breadcrumbs: Record<string, { label: string; href?: string }> = {
  "/dashboard": { label: "Dashboard", href: "/dashboard" },
  "/rooms": { label: "Labs", href: "/rooms" },
  "/academy": { label: "Academy", href: "/academy" },
  "/ranking": { label: "Ranking", href: "/ranking" },
  "/profile": { label: "Profile", href: "/profile" },
};

function getBreadcrumb(pathname: string): { label: string; href: string }[] {
  if (pathname === "/") return [];
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [];
  const first = "/" + segments[0];
  const base = breadcrumbs[first] ?? { label: segments[0], href: first };
  const out: { label: string; href: string }[] = [{ label: base.label, href: base.href ?? first }];
  if (segments.length > 1) {
    const sub = segments.slice(1).join("/");
    out.push({ label: decodeURIComponent(sub).replace(/-/g, " "), href: pathname });
  }
  return out;
}

export function AppHeader() {
  const pathname = usePathname();
  const crumbs = getBreadcrumb(pathname);

  return (
    <header className="shrink-0 border-b border-white/5 bg-surface/80 backdrop-blur-sm md:sticky md:top-0 md:z-10">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-sm text-text-secondary" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-text-primary">
            VulnLabX
          </Link>
          {crumbs.map((crumb, i) => (
            <span key={crumb.href} className="flex items-center gap-2">
              <span className="text-white/30">/</span>
              {i === crumbs.length - 1 ? (
                <span className="font-medium text-text-primary">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="transition-colors hover:text-accent">
                  {crumb.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
