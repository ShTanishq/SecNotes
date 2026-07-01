"use client";

import Link from "next/link";
import {
  Archive,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Shield,
  Star,
  StickyNote,
  Trash2,
} from "lucide-react";
import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES } from "@/lib/constants/categories";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/notes", label: "All Notes", icon: StickyNote },
  { href: "/notes/new", label: "New Note", icon: Plus },
  { href: "/favorites", label: "Favorites", icon: Star },
  { href: "/archive", label: "Archive", icon: Archive },
  { href: "/trash", label: "Trash", icon: Trash2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface AppSidebarProps {
  pathname: string;
}

export function AppSidebar({ pathname }: AppSidebarProps) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-2 px-4 py-5">
        <Shield className="h-6 w-6 text-primary" />
        <div>
          <p className="font-semibold">CyberNotes</p>
          <p className="text-xs text-muted-foreground">Knowledge base</p>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent",
              pathname === href ||
                (href !== "/notes" && pathname.startsWith(href + "/"))
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}

        <Separator className="my-3" />

        <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Categories
        </p>
        {CATEGORIES.map(({ value, label }) => (
          <Link
            key={value}
            href={`/categories/${value.toLowerCase()}`}
            className={cn(
              "block rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent",
              pathname === `/categories/${value.toLowerCase()}`
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground"
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <form action={signOut}>
          <Button variant="ghost" className="w-full justify-start gap-2" type="submit">
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
