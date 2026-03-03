import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";

// ── GET /api/posts — Feed ────────────────────────────────

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "20");
    const skip = (page - 1) * limit;
    const authorIdParam = searchParams.get("authorId");

    const currentUser = await prisma.user.findUnique({
      where: { cognitoId: authUser.cognitoId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let authorIds: string[];

    if (authorIdParam) {
      // Filter to a specific user's posts (for profile pages)
      authorIds = [authorIdParam];
    } else {
      // Get IDs of users that are mutual connections (matches)
      const outgoing = await prisma.connection.findMany({
        where: { fromUserId: currentUser.id },
        select: { toUserId: true },
      });
      const outgoingIds = outgoing.map((c) => c.toUserId);

      const mutual = await prisma.connection.findMany({
        where: {
          fromUserId: { in: outgoingIds },
          toUserId: currentUser.id,
        },
        select: { fromUserId: true },
      });
      const matchIds = mutual.map((c) => c.fromUserId);

      // Include own posts + matched connections' posts
      authorIds = [currentUser.id, ...matchIds];
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: { authorId: { in: authorIds } },
        include: {
          author: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true } },
          likes: { select: { userId: true } },
          _count: { select: { likes: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.post.count({ where: { authorId: { in: authorIds } } }),
    ]);

    return NextResponse.json({
      posts: posts.map((post) => ({
        id: post.id,
        authorId: post.authorId,
        author: post.author,
        content: post.content,
        timestamp: post.createdAt.toISOString(),
        likes: post._count.likes,
        isLiked: post.likes.some((l) => l.userId === currentUser.id),
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

// ── POST /api/posts — Create post ────────────────────────

export async function POST(request: Request) {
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

    // Only approved users can post
    if (currentUser.status !== "approved") {
      return NextResponse.json({ error: "Account not approved" }, { status: 403 });
    }

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        authorId: currentUser.id,
        content: content.trim(),
      },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true } },
      },
    });

    return NextResponse.json(
      {
        id: post.id,
        authorId: post.authorId,
        author: post.author,
        content: post.content,
        timestamp: post.createdAt.toISOString(),
        likes: 0,
        isLiked: false,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
