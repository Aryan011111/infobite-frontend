"use client";

import React from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AppSidebar } from "./AppSidebar";
import { useSidebar } from "./sidebar-context";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";

export function SidebarWrapper() {
  const { isOpen, setIsOpen } = useSidebar();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <>
      {/* Mobile Sidebar - Sheet (overlay) */}
      {!isDesktop && (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <AppSidebar />
          </SheetContent>
        </Sheet>
      )}

      {/* Desktop Sidebar - Pushes content */}
      {isDesktop && (
        <aside
          className={cn(
            "fixed left-0 top-16 h-[calc(100vh-4rem)] z-40 transition-all duration-300 ease-in-out",
            isOpen ? "w-64" : "w-0"
          )}
        >
          <div className={cn(
            "h-full overflow-hidden transition-opacity duration-300",
            isOpen ? "opacity-100" : "opacity-0"
          )}>
            <AppSidebar />
          </div>
        </aside>
      )}
    </>
  );
}
