"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { BookOpen, Compass, Dumbbell, LayoutDashboard, Layers, LogOut, Mail, Menu, MessageSquare,
  Moon, Settings, Sun, User, Users, X, ChartNoAxesCombined } from "lucide-react";
import Brand from "@/components/Brand";
import { useTheme } from "@/components/Providers";

const personal = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["My plans", "/dashboard/user/saved", Dumbbell],
  ["Explore plans", "/explore", Compass],
  ["AI history", "/dashboard/user/history", BookOpen],
  ["My profile", "/dashboard/user/profile", User],
] as const;
const admin = [
  ["Analytics", "/dashboard/admin/analytics", ChartNoAxesCombined],
  ["Members", "/dashboard/admin/users", Users],
  ["Plans", "/dashboard/admin/blueprints", Layers],
  ["Reviews", "/dashboard/admin/reviews", MessageSquare],
  ["Inbox", "/dashboard/admin/inbox", Mail],
  ["Settings", "/dashboard/admin/settings", Settings],
] as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/login?callbackUrl=" + encodeURIComponent(pathname));
    drawer.current?.close();
  }, [status, pathname, router]);

  if (!session) return <p role="status" className="m-auto p-10">Opening your dashboard…</p>;

  const groups = [{ label: "Personal", links: personal }];
  const sections = session.user.role === "ADMIN" ? [...groups, { label: "Administration", links: admin }] : groups;
  const navigation = (
    <div className="flex min-h-full flex-col gap-7 p-5">
      <div className="flex items-center justify-between">
        <Brand />
        <button className="p-2.5 lg:hidden" aria-label="Close navigation" onClick={() => drawer.current?.close()}><X/></button>
      </div>
      {sections.map(({ label, links }) => (
        <nav key={label} aria-label={label} className="space-y-1">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
          {links.map(([title, path, Icon]) => (
            <Link key={path} href={path} aria-current={pathname === path ? "page" : undefined}
              onClick={() => drawer.current?.close()}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${pathname === path ? "bg-volt text-black" : "hover:bg-muted"}`}>
              <Icon size={18}/>{title}
            </Link>
          ))}
        </nav>
      ))}
      <button onClick={() => signOut({ callbackUrl: "/" })} className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-muted">
        <LogOut size={18}/>Sign out
      </button>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 overflow-y-auto border-r border-border bg-card lg:block">{navigation}</aside>
      <dialog ref={drawer} className="m-0 h-dvh max-h-dvh w-72 bg-card text-foreground backdrop:bg-black/60" aria-label="Dashboard navigation">
        {navigation}
      </dialog>
      <div className="min-w-0 flex-1">
        <header className="flex h-17 items-center gap-1 border-b border-border bg-card px-2 sm:gap-3 sm:px-8">
          <button className="p-2.5 lg:hidden" onClick={() => drawer.current?.showModal()} aria-label="Open navigation"><Menu/></button>
          <div className="lg:hidden"><Brand /></div>
          <span className="hidden text-sm font-semibold lg:block">Dashboard</span>
          <button onClick={toggleTheme} aria-label="Toggle theme" className="ml-auto rounded-full p-3 hover:bg-muted">
            {theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}
          </button>
          <Link href="/dashboard/user/profile" aria-label="View profile" className="grid size-10 place-items-center rounded-full bg-muted font-bold">
            {session.user.name?.[0]?.toUpperCase() || <User size={17}/>}
          </Link>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
