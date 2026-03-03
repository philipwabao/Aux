import type { Profile } from "@/lib/types";
import { DiscoveryProfileCard } from "./discovery-profile-card";

export function ProfileCardGrid({ profiles }: { profiles: Profile[] }) {
  if (profiles.length === 0) {
    return (
      <div className="text-center py-16">
        <svg
          className="w-10 h-10 text-slate-300 mx-auto mb-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <p className="text-sm text-slate-500">No profiles found.</p>
        <p className="text-xs text-slate-400 mt-1">Try a different search or filter.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {profiles.map((profile) => (
        <DiscoveryProfileCard key={profile.id} profile={profile} />
      ))}
    </div>
  );
}
