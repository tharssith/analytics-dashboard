"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  LayoutDashboard,
  Menu,
  Search,
  Upload,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { Logo } from "@/components/brand/Logo";
import { LogoutButton } from "@/components/filters/LogoutButton";
import { ShareButton } from "@/components/report/ShareButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { goToDashboardSection } from "@/lib/hash-section";

const ExportMenu = dynamic(
  () => import("@/components/report/ExportMenu").then((mod) => ({ default: mod.ExportMenu })),
  {
    ssr: false,
    loading: () => <div className="h-11 w-40 rounded-[10px] bg-track" aria-hidden />,
  },
);

const NAV = [
  { href: "/dashboard", hash: "monitor", label: "Monitor", icon: LayoutDashboard },
  { href: "/dashboard", hash: "diagnose", label: "Diagnose", icon: Search },
  { href: "/dashboard", hash: "forecast", label: "Forecast", icon: Activity },
  { href: "/dashboard", hash: "prove", label: "Prove", icon: BarChart3 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/upload", label: "Upload", icon: Upload },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("monitor");

  useEffect(() => {
    const sync = () => setHash(window.location.hash.replace("#", "") || "monitor");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname]);

  function isActive(item: (typeof NAV)[number]) {
    if (item.href === "/dashboard") {
      if (pathname !== "/dashboard") return false;
      if (!item.hash) return true;
      return hash === item.hash;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const nav = (
    <SideNav
      pathname={pathname}
      hash={hash}
      isActive={isActive}
      onNavigate={(item) => {
        setOpen(false);
        if (item.hash) setHash(item.hash);
      }}
    />
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <div className="px-5 py-5">
          <Logo />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto scroll-touch">{nav}</div>
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-background/70 backdrop-blur-[12px]"
            onClick={() => setOpen(false)}
          />
          <aside className="page-enter relative h-full w-60 border-r border-border bg-surface">
            <div className="flex items-center justify-between px-4 py-4">
              <Logo />
              <button
                type="button"
                className="btn-press btn-secondary h-11 w-11 p-0"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 py-2 backdrop-blur-md">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              className="btn-press btn-secondary h-11 w-11 p-0"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu size={18} />
            </button>
            <Logo />
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <ShareButton />
            <ExportMenu />
            <LogoutButton />
          </div>
        </header>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

function SideNav({
  pathname,
  hash,
  isActive,
  onNavigate,
}: {
  pathname: string;
  hash: string;
  isActive: (item: (typeof NAV)[number]) => boolean;
  onNavigate: (item: (typeof NAV)[number]) => void;
}) {
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ y: 0, h: 44, visible: false });
  const activeIndex = NAV.findIndex(isActive);

  useLayoutEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (!el) {
      setIndicator((current) => ({ ...current, visible: false }));
      return;
    }
    setIndicator({ y: el.offsetTop, h: el.offsetHeight, visible: true });
  }, [activeIndex, pathname, hash]);

  return (
    <nav className="relative flex flex-col gap-1 p-3">
      {indicator.visible ? (
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 left-3 right-3 rounded-[10px] bg-active transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none"
          style={{
            height: indicator.h,
            transform: `translateY(${indicator.y}px)`,
          }}
        />
      ) : null}
      {NAV.map((item, index) => {
        const Icon = item.icon;
        const active = isActive(item);
        const href = item.hash ? `${item.href}#${item.hash}` : item.href;
        return (
          <Link
            key={item.label}
            href={href}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            onClick={(event) => {
              onNavigate(item);
              if (!item.hash) return;
              if (pathname === "/dashboard") {
                event.preventDefault();
                goToDashboardSection(item.hash);
              }
            }}
            className={`btn-press relative z-10 flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm font-medium ${
              active ? "text-active-text" : "text-muted hover:text-foreground"
            }`}
          >
            <Icon size={16} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
