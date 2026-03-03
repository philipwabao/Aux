"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import type { Profile, FeedPost } from "@/lib/types";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfilePosts } from "@/components/profile/profile-posts";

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

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        // Fetch profile
        const profileRes = await fetch(`/api/users/${id}`);
        if (!profileRes.ok) {
          setNotFound(true);
          return;
        }
        const profileData = await profileRes.json();
        setProfile({
          ...profileData,
          isConnected: profileData.relationshipStatus === "match",
        });

        // Fetch user's posts
        const postsRes = await fetch(`/api/posts?authorId=${id}&limit=50`);
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(
            postsData.posts.map((p: FeedPost) => ({
              ...p,
              comments: 0,
              timestamp: formatTimestamp(p.timestamp),
            }))
          );
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl">
        <div className="text-center py-12 text-sm text-slate-400">
          Loading profile...
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="max-w-2xl">
        <Link
          href="/home"
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          &larr; Back to home
        </Link>
        <div className="text-center py-12 text-sm text-slate-400 mt-8">
          Profile not found.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <ProfileHeader profile={profile} postCount={posts.length} />
      <ProfilePosts posts={posts} />
    </div>
  );
}
