export type TierSlug = "organization" | "talent" | "investor";

export type RelationshipAction = "interested" | "peer" | "scouting" | "partner" | "tracking";
export type RelationshipStatus = "none" | "outgoing" | "match";

export interface Tier {
  slug: TierSlug;
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  visible: boolean;
  subtypes: string[];
}

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  tier: TierSlug;
  subtype: string;
  headline: string;
  location: string;
  connectionCount: number;
  isConnected: boolean;
  relationshipStatus: RelationshipStatus;
  discoverable: boolean;
  intent: string;
}

export interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  tier: TierSlug;
  subtype: string;
  stats: {
    profileViews: number;
    connections: number;
    pendingApprovals: number;
  };
}

export interface NavItem {
  label: string;
  href: string;
  icon: "home" | "discover" | "messages" | "settings";
}

export interface PostAuthor {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
  tier: TierSlug;
  subtype: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  author?: PostAuthor;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked: boolean;
}

export interface DigestEvent {
  id: string;
  icon: "rocket" | "briefcase" | "trending" | "clock" | "users";
  label: string;
  tier: TierSlug;
  postId?: string;
}

export interface InsightCard {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  postIds: string[];
  tier: TierSlug;
}

export interface QuickAction {
  label: string;
  filter: string;
}

export interface SpotlightAd {
  id: string;
  orgName: string;
  tagline: string;
  description: string;
  cta: string;
  ctaHref?: string;
  tier: TierSlug;
}

export interface SponsoredPost {
  id: string;
  authorName: string;
  authorSubtype: string;
  tier: TierSlug;
  content: string;
  likes: number;
  comments: number;
}
