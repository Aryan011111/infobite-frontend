"use client";

import React from "react";
import { useSidebar } from "./sidebar-context";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";

export function MainContent({ children }: { children: React.ReactNode }) {
  const { isOpen } = useSidebar();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <div
      className={cn(
        "pt-16 transition-all duration-300 ease-in-out",
        // On desktop, add left padding when sidebar is open
        isDesktop && isOpen ? "md:pl-64" : "md:pl-0"
      )}
    >
      {children}
    </div>
  );
}
