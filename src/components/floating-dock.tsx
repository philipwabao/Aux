"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";
import type { NavItem } from "@/lib/types";

const NAV_ICONS: { icon: NavItem["icon"]; href: string; label: string; svg: React.ReactNode }[] = [
  {
    icon: "home",
    href: "/home",
    label: "Home",
    svg: (
      <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    icon: "discover",
    href: "/home/discover",
    label: "Discover",
    svg: (
      <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    icon: "messages",
    href: "/home/messages",
    label: "Messages",
    svg: (
      <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    icon: "settings",
    href: "/home/settings",
    label: "Settings",
    svg: (
      <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
  },
];

function ProfilePopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, logout } = useAuth();

  const tierKey = user?.tier ?? "talent";
  const tier = TIERS[tierKey];
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}` : "??";

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose]);

  if (!open || !user) return null;

  async function handleSignOut() {
    onClose();
    await logout();
    router.push("/");
  }

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-200/50 overflow-hidden z-50"
    >
      {/* Tier accent strip */}
      <div className={`h-1 w-full ${tier.bgClass}`} />

      {/* Profile info */}
      <div className="p-5">
        <Link
          href={`/home/profile/${user.id}`}
          onClick={onClose}
          className="flex items-center gap-3 mb-4 rounded-lg -m-1 p-1 hover:bg-slate-50 transition-colors"
        >
          <div className={`w-11 h-11 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0`}>
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user.firstName} {user.lastName}
            </p>
            <span className={`inline-flex items-center gap-1 text-xs ${tier.textClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${tier.bgClass}`} />
              {tier.label} · {user.subtype || "Member"}
            </span>
          </div>
        </Link>

        {/* Status badge */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
            user.status === "approved" ? "bg-green-50 text-green-700" :
            user.status === "pending" ? "bg-amber-50 text-amber-700" :
            "bg-red-50 text-red-700"
          }`}>
            {user.status === "approved" ? "Approved" : user.status === "pending" ? "Pending review" : "Rejected"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-slate-100 px-3 py-2">
        {user.status === "pending" && !user.profile?.bio && (
          <Link
            href="/home/verify"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors font-medium"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            Complete verification
          </Link>
        )}
        <Link
          href={`/home/profile/${user.id}`}
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          View profile
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign out
        </button>
      </div>
    </div>
  );
}

export function FloatingDock() {
  const pathname = usePathname();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const { user } = useAuth();

  const tierKey = user?.tier ?? "talent";
  const tier = TIERS[tierKey];
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}` : "??";

  // Ring color for the avatar based on tier
  const ringColorClass =
    tierKey === "organization" ? "ring-cyan-400" :
    tierKey === "talent" ? "ring-blue-500" :
    "ring-purple-500";

  const needsVerify = user?.status === "pending" && !user.profile?.bio;
  const isOnVerify = pathname === "/home/verify";

  return (
    <>
      {/* Desktop dock — floating top center */}
      <div className="hidden lg:block fixed top-4 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-xl shadow-lg shadow-slate-200/40 px-2 py-1.5">
          {/* Logo */}
          <Link href="/home" className="flex items-center gap-2 pl-2 pr-4">
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-4 rounded-full bg-cyan-400" />
              <div className="w-1.5 h-4 rounded-full bg-blue-500" />
              <div className="w-1.5 h-4 rounded-full bg-purple-500" />
            </div>
            <span className="text-sm font-bold text-slate-900">Auxerta</span>
          </Link>

          {/* Divider */}
          <div className="w-px h-6 bg-slate-200 mx-1" />

          {/* Nav icons */}
          <div className="flex items-center gap-0.5 mx-1">
            {NAV_ICONS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.icon}
                  href={item.href}
                  className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all group ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  }`}
                >
                  {item.svg}
                  {/* Tooltip */}
                  <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-slate-900 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Verify button — shows in dock when user needs to verify */}
          {needsVerify && !isOnVerify && (
            <>
              <div className="w-px h-6 bg-slate-200 mx-1" />
              <Link
                href="/home/verify"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors animate-pulse"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                Verify
              </Link>
            </>
          )}

          {/* Divider */}
          <div className="w-px h-6 bg-slate-200 mx-1" />

          {/* Avatar with tier ring */}
          <div className="relative pl-1 pr-1">
            <button
              onClick={() => setPopoverOpen(!popoverOpen)}
              className={`w-8 h-8 rounded-full ring-2 ${ringColorClass} flex items-center justify-center text-white text-xs font-semibold cursor-pointer transition-transform hover:scale-105 ${tier.bgClass}`}
            >
              {initials}
            </button>
            <ProfilePopover open={popoverOpen} onClose={() => setPopoverOpen(false)} />
          </div>
        </div>
      </div>

      {/* Mobile dock — floating bottom center */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-xl shadow-lg shadow-slate-200/40 px-2 py-1.5">
          {/* Verify button — mobile */}
          {needsVerify && !isOnVerify && (
            <Link
              href="/home/verify"
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-colors animate-pulse"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </Link>
          )}

          {/* Nav icons */}
          {NAV_ICONS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.icon}
                href={item.href}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                }`}
              >
                {item.svg}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="w-px h-6 bg-slate-200 mx-0.5" />

          {/* Avatar */}
          <div className="relative">
            <button
              onClick={() => setPopoverOpen(!popoverOpen)}
              className={`w-8 h-8 rounded-full ring-2 ${ringColorClass} flex items-center justify-center text-white text-xs font-semibold cursor-pointer ${tier.bgClass}`}
            >
              {initials}
            </button>
            {/* Mobile popover goes upward */}
            {popoverOpen && user && (
              <div className="absolute right-0 bottom-full mb-2 w-72 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-200/50 overflow-hidden z-50">
                <div className={`h-1 w-full ${tier.bgClass}`} />
                <div className="p-5">
                  <Link
                    href={`/home/profile/${user.id}`}
                    onClick={() => setPopoverOpen(false)}
                    className="flex items-center gap-3 mb-4 rounded-lg -m-1 p-1 hover:bg-slate-50 transition-colors"
                  >
                    <div className={`w-11 h-11 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0`}>
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <span className={`inline-flex items-center gap-1 text-xs ${tier.textClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${tier.bgClass}`} />
                        {tier.label} · {user.subtype || "Member"}
                      </span>
                    </div>
                  </Link>
                </div>
                <div className="border-t border-slate-100 px-3 py-2">
                  {needsVerify && (
                    <Link
                      href="/home/verify"
                      onClick={() => setPopoverOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors font-medium"
                    >
                      Complete verification
                    </Link>
                  )}
                  <Link
                    href={`/home/profile/${user.id}`}
                    onClick={() => setPopoverOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    View profile
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setPopoverOpen(false)}
                    className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Sign out
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
