"use client";
import { Nav } from "@/components/navigation/Nav";
import { CustomCursor } from "@/components/interactions/CustomCursor";
import { TransitionProvider } from "@/components/interactions/TransitionProvider";
import { TapLift } from "@/components/interactions/TapLift";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <TransitionProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main">{children}</main>
      <CustomCursor />
      <TapLift />
    </TransitionProvider>
  );
}
