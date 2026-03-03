"use client";

import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";

export function ComposeButton({ onCompose }: { onCompose: () => void }) {
  const { user } = useAuth();

  const tierKey = user?.tier ?? "talent";
  const tier = TIERS[tierKey];
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}` : "??";

  return (
    <button
      onClick={onCompose}
      className="w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex items-center gap-3 hover:border-slate-300 transition-colors cursor-pointer text-left"
    >
      <div
        className={`w-10 h-10 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
      >
        {initials}
      </div>
      <span className="text-sm text-slate-400">
        Write a post
      </span>
    </button>
  );
}
