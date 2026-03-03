import { PostCard } from "@/components/home/post-card";
import type { FeedPost } from "@/lib/types";

export function ProfilePosts({ posts }: { posts: FeedPost[] }) {
  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Posts</h2>
      {posts.length === 0 ? (
        <div className="text-center py-12 text-sm text-slate-400">
          No posts yet.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
