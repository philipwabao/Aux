import { TIERS } from "./mock-data";
import type { TierSlug, RelationshipAction, RelationshipStatus } from "./types";

export function getRelationshipAction(
  currentTier: TierSlug,
  targetTier: TierSlug
): RelationshipAction {
  if (currentTier === "talent" && targetTier === "organization") return "interested";
  if (currentTier === "talent" && targetTier === "talent") return "peer";
  if (currentTier === "organization" && targetTier === "talent") return "scouting";
  if (currentTier === "organization" && targetTier === "organization") return "partner";
  return "tracking";
}

const ACTION_LABELS: Record<RelationshipAction, { idle: string; active: string }> = {
  interested: { idle: "Interested", active: "Interested" },
  peer: { idle: "Peer", active: "Peered" },
  scouting: { idle: "Scouting", active: "Scouting" },
  partner: { idle: "Partner", active: "Partnered" },
  tracking: { idle: "Tracking", active: "Tracking" },
};

export interface ButtonConfig {
  label: string;
  variant: "default" | "active" | "match";
  className: string;
}

export function getButtonConfig(
  currentTier: TierSlug,
  targetTier: TierSlug,
  status: RelationshipStatus
): ButtonConfig {
  const action = getRelationshipAction(currentTier, targetTier);
  const labels = ACTION_LABELS[action];
  const tier = TIERS[targetTier];

  if (status === "match") {
    // Match uses target's tier color at low opacity
    const matchColors: Record<TierSlug, string> = {
      organization: "bg-cyan-400/10 border border-cyan-400/30 text-cyan-600",
      talent: "bg-blue-500/10 border border-blue-500/30 text-blue-600",
      investor: "bg-purple-500/10 border border-purple-500/30 text-purple-600",
    };
    return {
      label: "Matched",
      variant: "match",
      className: `${matchColors[targetTier]} font-medium`,
    };
  }

  if (status === "outgoing") {
    return {
      label: `${labels.active} \u2713`,
      variant: "active",
      className: "border border-slate-200 text-slate-400",
    };
  }

  // status === "none"
  return {
    label: labels.idle,
    variant: "default",
    className: "border border-slate-300 text-slate-700 hover:bg-slate-50",
  };
}
