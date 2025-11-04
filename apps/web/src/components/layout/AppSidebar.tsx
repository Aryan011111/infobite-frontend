"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  Home,
  FileText,
} from "lucide-react";

const mainNavItems = [
  { name: "Home", icon: Home, href: "/" },
  { name: "Books", icon: BookOpen, href: "/notebooks" },
  { name: "Articles", icon: FileText, href: "/articles" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-background">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">InfoBite</span>
        </Link>
      </div>

      <ScrollArea className="flex-1 px-3">
        <div className="space-y-1">
          {/* Main Navigation */}
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3",
                    isActive && "bg-secondary"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer Links */}
      <div className="border-t p-4">
        <div className="space-y-2">
          <Link
            href="/policies/privacy"
            className="block text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/policies/terms"
            className="block text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Terms & Conditions
          </Link>
          <Link
            href="/policies/refunds"
            className="block text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancellations & Refunds
          </Link>
          <Link
            href="/policies/shipping"
            className="block text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Shipping & Delivery
          </Link>
          <Link
            href="/policies/contact"
            className="block text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact Us
          </Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          © 2025 InfoBite. All rights reserved.
        </p>
      </div>
    </div>
  );
}
