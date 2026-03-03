"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import {
  getQuickActions,
  getSpotlightAds,
  getSponsoredPosts,
  filterFeed,
} from "@/lib/digest-helpers";
import type {
  FeedPost,
  QuickAction,
  SponsoredPost as SponsoredPostType,
} from "@/lib/types";

import { GreetingHeader } from "@/components/home/greeting-header";
import { Spotlight } from "@/components/home/spotlight";
import { PostCard } from "@/components/home/post-card";
import { SponsoredPost } from "@/components/home/sponsored-post";
import { ComposeButton } from "@/components/home/compose-button";
import { ComposeModal } from "@/components/home/compose-modal";

type ViewMode = "digest" | "feed";

function QuickActions({
  actions,
  activeFilter,
  onFilterChange,
}: {
  actions: QuickAction[];
  activeFilter: string | null;
  onFilterChange: (filter: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => {
        const active = activeFilter === action.filter;
        return (
          <button
            key={action.filter}
            onClick={() => onFilterChange(active ? null : action.filter)}
            className={`inline-flex items-center text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
              active
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {action.label}
          </button>
        );
      })}
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const [view, setView] = useState<ViewMode>("digest");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>([]);
  const [composeOpen, setComposeOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const quickActions = useMemo(() => getQuickActions(), []);
  const spotlightAds = useMemo(() => getSpotlightAds(), []);
  const sponsoredPosts = useMemo(() => getSponsoredPosts(), []);

  // Fetch feed from API
  const fetchFeed = useCallback(async () => {
    try {
      const res = await fetch("/api/posts?limit=50");
      if (res.ok) {
        const data = await res.json();
        setFeedPosts(
          data.posts.map((p: FeedPost) => ({
            ...p,
            comments: 0, // comments not yet implemented
            timestamp: formatTimestamp(p.timestamp),
          }))
        );
      }
    } catch {
      // keep empty feed on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchFeed();
    else setLoading(false);
  }, [user, fetchFeed]);

  const filteredFeed = useMemo(
    () => filterFeed(feedPosts, activeFilter),
    [feedPosts, activeFilter]
  );

  function switchToFeed(filter?: string | null) {
    setActiveFilter(filter ?? null);
    setView("feed");
  }

  async function handleNewPost(content: string) {
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const newPost = await res.json();
        setFeedPosts((prev) => [
          {
            ...newPost,
            comments: 0,
            timestamp: "Just now",
          },
          ...prev,
        ]);
      }
    } catch {
      // silently fail — could add error toast later
    }

    setView("feed");
    setActiveFilter(null);
  }

  return (
    <>
      {view === "digest" ? (
        <div className="max-w-4xl">
          <GreetingHeader />

          <div className="mt-6">
            <ComposeButton onCompose={() => setComposeOpen(true)} />
          </div>

          <div className="mt-6">
            <Spotlight ads={spotlightAds} />
          </div>

          <div className="mt-6">
            <QuickActions
              actions={quickActions}
              activeFilter={null}
              onFilterChange={(filter) => switchToFeed(filter)}
            />
          </div>

          {loading ? (
            <div className="mt-8 text-center text-sm text-slate-400">
              Loading feed...
            </div>
          ) : feedPosts.length > 0 ? (
            <div className="mt-8 text-center">
              <button
                onClick={() => switchToFeed(null)}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                See all posts ({feedPosts.length}) &rarr;
              </button>
            </div>
          ) : (
            <div className="mt-8 text-center text-sm text-slate-400">
              No posts yet. Write the first one!
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setView("digest");
                  setActiveFilter(null);
                }}
                className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
              >
                &larr; Digest
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {activeFilter
                    ? quickActions.find((a) => a.filter === activeFilter)
                        ?.label ?? "Posts"
                    : "All Posts"}
                </h1>
                <p className="text-sm text-slate-500">
                  {filteredFeed.length} post
                  {filteredFeed.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <Link
              href="/home/discover"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Discover people &rarr;
            </Link>
          </div>

          <div className="mb-6">
            <QuickActions
              actions={quickActions}
              activeFilter={activeFilter}
              onFilterChange={(filter) => setActiveFilter(filter)}
            />
          </div>

          <div className="space-y-4 max-w-2xl">
            <ComposeButton onCompose={() => setComposeOpen(true)} />

            {loading ? (
              <div className="text-center py-12 text-sm text-slate-400">
                Loading...
              </div>
            ) : filteredFeed.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-400">
                No posts match this filter.
              </div>
            ) : (
              <FeedWithAds
                posts={filteredFeed}
                sponsoredPosts={sponsoredPosts}
              />
            )}
          </div>
        </div>
      )}

      <ComposeModal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        onPost={handleNewPost}
      />
    </>
  );
}

function FeedWithAds({
  posts,
  sponsoredPosts,
}: {
  posts: FeedPost[];
  sponsoredPosts: SponsoredPostType[];
}) {
  const items: React.ReactNode[] = [];
  let adIndex = 0;

  posts.forEach((post, i) => {
    items.push(<PostCard key={post.id} post={post} />);

    if ((i + 1) % 2 === 0 && adIndex < sponsoredPosts.length) {
      items.push(
        <SponsoredPost
          key={sponsoredPosts[adIndex].id}
          post={sponsoredPosts[adIndex]}
        />
      );
      adIndex++;
    }
  });

  return <>{items}</>;
}

// ── Helpers ──────────────────────────────────────────────

function formatTimestamp(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return isoString;
  }
}
