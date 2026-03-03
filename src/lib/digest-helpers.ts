import type {
  FeedPost,
  QuickAction,
  SpotlightAd,
  SponsoredPost,
} from "./types";

export function getGreeting(firstName: string): string {
  return firstName;
}

export function getQuickActions(): QuickAction[] {
  return [
    { label: "Open roles", filter: "hiring" },
    { label: "Milestones", filter: "milestones" },
    { label: "Perspectives", filter: "takes" },
    { label: "New connections", filter: "connections" },
  ];
}

export function getSpotlightAds(): SpotlightAd[] {
  return [
    {
      id: "ad1",
      orgName: "Auxerta Social",
      tagline: "Welcome to the network",
      description:
        "Where organizations, talent, and investors connect differently. Discover people, share ideas, and build your network.",
      cta: "Discover people",
      ctaHref: "/home/discover",
      tier: "organization",
    },
  ];
}

export function getSponsoredPosts(): SponsoredPost[] {
  return [
    {
      id: "sp1",
      authorName: "Auxerta Social",
      authorSubtype: "Platform",
      tier: "organization",
      content:
        "Welcome to Auxerta Social! Start by completing your profile verification, then discover people across organizations, talent, and investors. Your network starts here.",
      likes: 0,
      comments: 0,
    },
    {
      id: "sp2",
      authorName: "Auxerta Social",
      authorSubtype: "Platform",
      tier: "organization",
      content:
        "Tip: Use the Discover page to find people in your industry. Express interest to connect — when both sides match, you're connected.",
      likes: 0,
      comments: 0,
    },
  ];
}

export function filterFeed(feed: FeedPost[], filter: string | null) {
  if (!filter) return feed;

  const keywords: Record<string, string[]> = {
    hiring: ["hiring", "looking for", "join", "role", "engineer"],
    milestones: ["series a", "shipped", "update", "closed", "launch"],
    takes: ["hot take", "think", "opinion", "bottleneck", "spent last week"],
  };

  const kws = keywords[filter];
  if (!kws || kws.length === 0) return feed;

  return feed.filter((post) =>
    kws.some((kw) => post.content.toLowerCase().includes(kw.toLowerCase()))
  );
}
