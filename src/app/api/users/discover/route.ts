import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";
import type { Tier } from "@/generated/prisma/client";

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tier = searchParams.get("tier") as Tier | null;
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "20");
    const skip = (page - 1) * limit;

    // Get requesting user
    const currentUser = await prisma.user.findUnique({
      where: { cognitoId: authUser.cognitoId },
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Build query
    const where = {
      discoverable: true,
      status: "approved" as const,
      id: { not: currentUser.id }, // exclude self
      ...(tier ? { tier } : {}),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: { profile: true },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    // Get relationship status for each user
    const userIds = users.map((u) => u.id);
    const [outgoing, incoming] = await Promise.all([
      prisma.connection.findMany({
        where: { fromUserId: currentUser.id, toUserId: { in: userIds } },
      }),
      prisma.connection.findMany({
        where: { fromUserId: { in: userIds }, toUserId: currentUser.id },
      }),
    ]);

    const outgoingSet = new Set(outgoing.map((c) => c.toUserId));
    const incomingSet = new Set(incoming.map((c) => c.fromUserId));

    const profiles = users.map((user) => {
      let relationshipStatus = "none";
      if (outgoingSet.has(user.id) && incomingSet.has(user.id)) {
        relationshipStatus = "match";
      } else if (outgoingSet.has(user.id)) {
        relationshipStatus = "outgoing";
      }

      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        avatarUrl: user.avatarUrl,
        tier: user.tier,
        subtype: user.subtype,
        headline: user.headline,
        intent: user.intent,
        location: user.location,
        connectionCount: 0, // simplified for listing
        relationshipStatus,
        discoverable: user.discoverable,
      };
    });

    return NextResponse.json({
      profiles,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
