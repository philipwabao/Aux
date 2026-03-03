"use client";

import { useState, useEffect, useMemo } from "react";
import type { TierSlug, Profile } from "@/lib/types";
import { SearchBar } from "./search-bar";
import { TierFilter } from "./tier-filter";
import { ProfileCardGrid } from "./profile-card-grid";

export function DiscoveryGrid() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTier, setActiveTier] = useState<TierSlug | "all">("all");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfiles() {
      try {
        const tierParam = activeTier !== "all" ? `&tier=${activeTier}` : "";
        const res = await fetch(`/api/users/discover?limit=50${tierParam}`);
        if (res.ok) {
          const data = await res.json();
          setProfiles(
            data.profiles.map((p: Profile) => ({
              ...p,
              isConnected: p.relationshipStatus === "match",
            }))
          );
        }
      } catch {
        // keep empty
      } finally {
        setLoading(false);
      }
    }
    fetchProfiles();
  }, [activeTier]);

  const filtered = useMemo(() => {
    if (!searchQuery) return profiles;

    const q = searchQuery.toLowerCase();
    return profiles.filter((profile) => {
      const searchable =
        `${profile.firstName} ${profile.lastName} ${profile.username} ${profile.headline} ${profile.subtype}`.toLowerCase();
      return searchable.includes(q);
    });
  }, [profiles, searchQuery]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Discover</h1>
        <p className="mt-1 text-sm text-slate-500">
          Browse organizations and talent on Auxerta Social.
        </p>
      </div>
      <SearchBar value={searchQuery} onChange={setSearchQuery} />
      <div className="flex items-center justify-between">
        <TierFilter active={activeTier} onChange={setActiveTier} />
        <span className="text-xs text-slate-400">
          {loading ? "Loading..." : `${filtered.length} profile${filtered.length !== 1 ? "s" : ""}`}
        </span>
      </div>
      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">
          Loading profiles...
        </div>
      ) : (
        <ProfileCardGrid profiles={filtered} />
      )}
    </div>
  );
}
