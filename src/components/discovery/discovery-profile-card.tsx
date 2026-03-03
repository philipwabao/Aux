"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";
import { getButtonConfig } from "@/lib/relationship-helpers";
import type { Profile, RelationshipStatus } from "@/lib/types";

export function DiscoveryProfileCard({ profile }: { profile: Profile }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<RelationshipStatus>(
    profile.relationshipStatus
  );
  const tier = TIERS[profile.tier];
  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;
  const profileHref = `/home/profile/${profile.id}`;

  async function toggleConnection() {
    if (status === "none") {
      // Express interest
      try {
        const res = await fetch("/api/connections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ toUserId: profile.id, action: "interested" }),
        });
        if (res.ok) {
          const data = await res.json();
          setStatus(data.isMatch ? "match" : "outgoing");
        }
      } catch {
        // keep current status
      }
    } else if (status === "outgoing") {
      // Withdraw interest
      try {
        const res = await fetch(`/api/connections?toUserId=${profile.id}`, {
          method: "DELETE",
        });
        if (res.ok) setStatus("none");
      } catch {
        // keep current status
      }
    }
  }

  const currentUserTier = user?.tier ?? "talent";
  const btn = getButtonConfig(currentUserTier, profile.tier, status);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors">
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <Link href={profileHref}>
          <div
            className={`w-10 h-10 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0 hover:opacity-80 transition-opacity`}
          >
            {initials}
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={profileHref}
            className="text-sm font-semibold text-slate-900 truncate hover:underline block"
          >
            {profile.firstName} {profile.lastName}
          </Link>
          <p className="text-xs text-slate-500 truncate">@{profile.username}</p>
        </div>
      </div>

      {/* Subtype badge */}
      <div className="mb-3">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border ${tier.borderClass} text-slate-600`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${tier.bgClass}`} />
          {profile.subtype}
        </span>
      </div>

      {/* Headline */}
      <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-2">
        {profile.headline}
      </p>

      {/* Intent */}
      {profile.intent && (
        <p className={`text-xs font-medium mb-4 ${tier.textClass}`}>
          {profile.intent}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {profile.location || "—"}
          </span>
          <span>{profile.connectionCount} connections</span>
        </div>
        <button
          onClick={toggleConnection}
          className={`text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${btn.className}`}
        >
          {btn.label}
        </button>
      </div>
    </div>
  );
}
