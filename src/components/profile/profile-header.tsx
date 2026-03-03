"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";
import { getButtonConfig } from "@/lib/relationship-helpers";
import type { Profile, RelationshipStatus } from "@/lib/types";

export function ProfileHeader({
  profile,
  postCount,
}: {
  profile: Profile;
  postCount: number;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [status, setStatus] = useState<RelationshipStatus>(
    profile.relationshipStatus
  );
  const tier = TIERS[profile.tier];
  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;
  const isOwnProfile = user?.id === profile.id;

  async function toggleConnection() {
    if (status === "none") {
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

  // Profile completeness check for own profile
  const isIncomplete =
    isOwnProfile && (!profile.headline && !profile.location && !profile.intent);

  return (
    <div>
      <button
        onClick={() => router.back()}
        className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer mb-4"
      >
        &larr; Back
      </button>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-xl sm:text-2xl font-semibold shrink-0`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {profile.firstName} {profile.lastName}
              </h1>
              <p className="text-sm text-slate-500">@{profile.username}</p>
              <span
                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border mt-2 ${tier.borderClass} ${tier.textClass}`}
              >
                <span className={`w-1 h-1 rounded-full ${tier.bgClass}`} />
                {profile.subtype}
              </span>
            </div>
          </div>

          {!isOwnProfile && (
            <button
              onClick={toggleConnection}
              className={`text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0 ${btn.className}`}
            >
              {btn.label}
            </button>
          )}
        </div>

        {profile.headline && (
          <p className="text-sm text-slate-600 leading-relaxed mt-4">
            {profile.headline}
          </p>
        )}

        {profile.intent && (
          <p className={`text-xs font-medium mt-3 ${tier.textClass}`}>
            {profile.intent}
          </p>
        )}

        <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
          {profile.location && (
            <span className="flex items-center gap-1">
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {profile.location}
            </span>
          )}
          <span>{profile.connectionCount} connections</span>
          <span>
            {postCount} post{postCount !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {isIncomplete && (
        <Link
          href="/home/settings"
          className="block mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-slate-400 transition-colors"
        >
          <p className="text-sm text-slate-500">
            Your profile is looking a little empty.{" "}
            <span className="text-slate-700 font-medium underline underline-offset-2">
              Add a headline and intent
            </span>
          </p>
        </Link>
      )}
    </div>
  );
}
