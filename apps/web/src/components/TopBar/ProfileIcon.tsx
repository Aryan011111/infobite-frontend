"use client";
import Link from "next/link";
import { useState } from "react";
import { FaUser } from "react-icons/fa";
import { IoIosLogOut } from "react-icons/io";
import { IoDocumentText, IoFileTrayStackedOutline } from "react-icons/io5";
import { SlSettings } from "react-icons/sl";
import { useUser } from "@/hooks/use-user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export const ProfileIcon = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useUser();
  const router = useRouter();

  if (!user) {
    return (
      <div className="flex gap-2">
        <Button variant="outline" asChild>
          <Link href="/signin">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profilePicture} />
            <AvatarFallback className="bg-foreground text-background">
              {user.username?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex h-full w-64 flex-col border-l bg-background p-0">
        {/* Header */}
        <div className="p-6">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.profilePicture} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user.username?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base truncate">{user.username}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1">
            <Link href={`/user/${user.username}`} onClick={() => setIsOpen(false)}>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
              >
                <FaUser className="h-5 w-5" />
                <span>Profile</span>
              </Button>
            </Link>

            <Link href={`/user/${user.username}/?tab=articles`} onClick={() => setIsOpen(false)}>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
              >
                <IoDocumentText className="h-5 w-5" />
                <span>Your Articles</span>
              </Button>
            </Link>

            <Link href={`/user/${user.username}/?tab=collections`} onClick={() => setIsOpen(false)}>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
              >
                <IoFileTrayStackedOutline className="h-5 w-5" />
                <span>Your Collections</span>
              </Button>
            </Link>

            <Link href="/settings/profile" onClick={() => setIsOpen(false)}>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3"
              >
                <SlSettings className="h-5 w-5" />
                <span>Settings</span>
              </Button>
            </Link>

            <Separator className="my-2" />

            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
            >
              <IoIosLogOut className="h-5 w-5" />
              <span>Logout</span>
            </Button>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-4">
          <p className="text-xs text-muted-foreground">
            © 2025 InfoBite. All rights reserved.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};