"use client";

import { useState } from "react";
import { TIERS } from "@/lib/mock-data";
import type { SponsoredPost as SponsoredPostType } from "@/lib/types";

export function SponsoredPost({ post }: { post: SponsoredPostType }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const tier = TIERS[post.tier];
  const initials = post.authorName
    .split(" ")
    .map((w) => w[0])
    .join("");

  function toggleLike() {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
  }

  return (
    <article className={`rounded-xl border border-slate-200 bg-white p-5 sm:p-6 border-t-2 ${tier.borderClass}`}>
      <p className="text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
        {post.content}
      </p>

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-[10px] font-semibold shrink-0`}
          >
            {initials}
          </div>
          <div className="flex items-center gap-1.5 min-w-0 text-xs text-slate-400">
            <span className="font-medium text-slate-600 truncate">
              {post.authorName}
            </span>
            <span className={`w-1 h-1 rounded-full ${tier.bgClass} shrink-0`} />
            <span className="truncate">{post.authorSubtype}</span>
            <span className="shrink-0">&middot;</span>
            <span className="shrink-0 text-slate-300">Sponsored</span>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0 ml-4">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-1 text-xs transition-colors cursor-pointer ${
              liked ? "text-red-500" : "text-slate-300 hover:text-slate-500"
            }`}
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill={liked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
            {likeCount}
          </button>
          <button className="flex items-center gap-1 text-xs text-slate-300 hover:text-slate-500 transition-colors cursor-pointer">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            {post.comments}
          </button>
        </div>
      </div>
    </article>
  );
}
