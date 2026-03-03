import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";

// ── GET /api/users/stats — Dashboard stats ────────────────

export async function GET(request: Request) {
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

    // Count mutual connections (matches)
    const outgoing = await prisma.connection.findMany({
      where: { fromUserId: currentUser.id },
      select: { toUserId: true },
    });
    const outgoingIds = outgoing.map((c) => c.toUserId);

    const mutualCount = outgoingIds.length > 0
      ? await prisma.connection.count({
          where: {
            fromUserId: { in: outgoingIds },
            toUserId: currentUser.id,
          },
        })
      : 0;

    // Count incoming connection requests (not mutual — pending interest)
    const incomingCount = await prisma.connection.count({
      where: {
        toUserId: currentUser.id,
        fromUserId: { notIn: outgoingIds.length > 0 ? outgoingIds : ["_"] },
      },
    });

    return NextResponse.json({
      views: 0, // profile view tracking — future feature
      connections: mutualCount,
      pending: incomingCount,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
