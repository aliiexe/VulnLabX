"use client";

import { usePathname } from "next/navigation";
import { Nav } from "@/components/Nav";
import { AppHeader } from "@/components/AppHeader";
import { Footer } from "@/components/Footer";

export function LayoutWithNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const isPublicPage = pathname === "/how-it-works";
  const isLabPlay = pathname?.includes("/play");

  if (isLanding || isPublicPage) {
    return <div className="min-h-screen">{children}</div>;
  }

  if (isLabPlay) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <Nav />
        <div className="flex min-h-0 flex-1 flex-col">
          <AppHeader />
          <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
