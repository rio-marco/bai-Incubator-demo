"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "Platform", href: "#platform" },
  { label: "AI Marketplace", href: "#marketplace" },
  { label: "Security", href: "#security" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[10px] bg-primary text-[13px] font-extrabold tracking-tight text-primary-foreground shadow-sm">
            BAI
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white/25" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            BAI Incubator
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/login"
            className="inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-[13.5px] font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            Sign In
          </Link>
          <Link
            href="/register/client"
            className="inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-3 text-[13.5px] font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-white px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-4">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-md border border-input px-3 text-[13.5px] font-medium text-foreground hover:bg-accent"
                onClick={() => setOpen(false)}
              >
                Sign In
              </Link>
              <Link
                href="/register/client"
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-[13.5px] font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
                onClick={() => setOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
