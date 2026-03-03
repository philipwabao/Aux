import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";

// ── POST /api/posts/[id]/like — Toggle like ──────────────

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { cognitoId: authUser.cognitoId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { id: postId } = await params;

    // Check post exists
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Toggle: if already liked, remove; otherwise, add
    const existing = await prisma.postLike.findUnique({
      where: {
        postId_userId: { postId, userId: currentUser.id },
      },
    });

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
    } else {
      await prisma.postLike.create({
        data: { postId, userId: currentUser.id },
      });
    }

    const likeCount = await prisma.postLike.count({ where: { postId } });

    return NextResponse.json({
      postId,
      liked: !existing,
      likes: likeCount,
    });
  } catch {
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}
