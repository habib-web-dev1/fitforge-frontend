"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X, LogOut } from "lucide-react";
import Brand from "./Brand";
import { useTheme } from "./Providers";

const publicLinks = [
  ["Home", "/"], ["Explore", "/explore"], ["Blog", "/blog"],
  ["About", "/about"], ["Contact", "/contact"],
];
const memberLinks = [
  ["Dashboard", "/dashboard"], ["Explore", "/explore"],
  ["My plans", "/dashboard/user/saved"], ["AI history", "/dashboard/user/history"],
  ["Profile", "/dashboard/user/profile"],
];

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const links = session?.user.role === "ADMIN"
    ? [["Admin", "/dashboard/admin/analytics"], ...memberLinks]
    : session ? memberLinks : publicLinks;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const navigation = links.map(([label, href]) => {
    const current = pathname === href || (href === "/explore" && pathname.startsWith("/explore/"));
    return (
      <Link key={href} href={href} aria-current={current ? "page" : undefined}
        onClick={() => setOpen(false)}
        className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors lg:rounded-full lg:py-2 ${
          current ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}>
        {label}
      </Link>
    );
  });

  const actions = session ? (
    <button onClick={() => signOut({ callbackUrl: "/" })}
      className="flex items-center gap-2 rounded-full border border-border px-4 py-2.5 hover:bg-muted">
      <LogOut size={16}/> Sign out
    </button>
  ) : (
    <>
      <Link href="/auth/login" className="rounded-full px-4 py-3 hover:bg-muted">Sign in</Link>
      <Link href="/auth/register" className="rounded-full bg-volt px-5 py-3 text-[#101410] hover:brightness-95">Get started</Link>
    </>
  );

  return (
    <nav ref={nav} aria-label="Primary" className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Brand />
        <div className="hidden items-center gap-1 lg:flex">{navigation}</div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
            className="grid size-11 place-items-center rounded-full hover:bg-muted">
            {theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}
          </button>
          <div className="hidden items-center gap-1 text-sm font-bold lg:flex">{actions}</div>
          <button ref={trigger} aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open} aria-controls="mobile-links" onClick={() => setOpen(!open)}
            className="grid size-11 place-items-center rounded-full bg-muted lg:hidden">
            {open ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>
      <div id="mobile-links" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-border bg-background p-5 shadow-xl lg:hidden">
        <div className="grid">{navigation}</div>
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4 text-sm font-bold">{actions}</div>
      </div>
    </nav>
  );
}
