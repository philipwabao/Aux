import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";
import type { ConnectionAction } from "@/generated/prisma/client";

// ── POST /api/connections — Express interest ─────────────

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

    if (currentUser.status !== "approved") {
      return NextResponse.json({ error: "Account not approved" }, { status: 403 });
    }

    const body = await request.json();
    const { toUserId, action } = body;

    if (!toUserId || !action) {
      return NextResponse.json(
        { error: "toUserId and action are required" },
        { status: 400 }
      );
    }

    // Validate action
    const validActions: ConnectionAction[] = ["interested", "peer", "scouting", "partner", "tracking"];
    if (!validActions.includes(action)) {
      return NextResponse.json(
        { error: `action must be one of: ${validActions.join(", ")}` },
        { status: 400 }
      );
    }

    // Can't connect to self
    if (toUserId === currentUser.id) {
      return NextResponse.json({ error: "Cannot connect to yourself" }, { status: 400 });
    }

    // Check target exists
    const targetUser = await prisma.user.findUnique({ where: { id: toUserId } });
    if (!targetUser) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    // Upsert connection (update action if already exists)
    const connection = await prisma.connection.upsert({
      where: {
        fromUserId_toUserId: {
          fromUserId: currentUser.id,
          toUserId,
        },
      },
      update: { action },
      create: {
        fromUserId: currentUser.id,
        toUserId,
        action,
      },
    });

    // Check if it's a match (other direction exists)
    const reverse = await prisma.connection.findUnique({
      where: {
        fromUserId_toUserId: {
          fromUserId: toUserId,
          toUserId: currentUser.id,
        },
      },
    });

    return NextResponse.json(
      {
        id: connection.id,
        fromUserId: connection.fromUserId,
        toUserId: connection.toUserId,
        action: connection.action,
        isMatch: !!reverse,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create connection" }, { status: 500 });
  }
}

// ── DELETE /api/connections — Withdraw interest ──────────

export async function DELETE(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const toUserId = searchParams.get("toUserId");

    if (!toUserId) {
      return NextResponse.json({ error: "toUserId is required" }, { status: 400 });
    }

    await prisma.connection.delete({
      where: {
        fromUserId_toUserId: {
          fromUserId: currentUser.id,
          toUserId,
        },
      },
    });

    return NextResponse.json({ message: "Connection withdrawn" });
  } catch {
    return NextResponse.json({ error: "Failed to withdraw connection" }, { status: 500 });
  }
}

// ── GET /api/connections — List connections ───────────────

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

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") ?? "all"; // all | outgoing | incoming | matches

    if (type === "matches") {
      // Get mutual connections
      const outgoing = await prisma.connection.findMany({
        where: { fromUserId: currentUser.id },
        select: { toUserId: true, action: true },
      });
      const outgoingIds = outgoing.map((c) => c.toUserId);

      const mutual = await prisma.connection.findMany({
        where: {
          fromUserId: { in: outgoingIds },
          toUserId: currentUser.id,
        },
        include: {
          fromUser: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true, headline: true } },
        },
      });

      return NextResponse.json({
        connections: mutual.map((c) => ({
          userId: c.fromUserId,
          user: c.fromUser,
          theirAction: c.action,
          yourAction: outgoing.find((o) => o.toUserId === c.fromUserId)?.action,
        })),
      });
    }

    if (type === "outgoing") {
      const connections = await prisma.connection.findMany({
        where: { fromUserId: currentUser.id },
        include: {
          toUser: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true, headline: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        connections: connections.map((c) => ({
          id: c.id,
          userId: c.toUserId,
          user: c.toUser,
          action: c.action,
          createdAt: c.createdAt,
        })),
      });
    }

    if (type === "incoming") {
      const connections = await prisma.connection.findMany({
        where: { toUserId: currentUser.id },
        include: {
          fromUser: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true, headline: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        connections: connections.map((c) => ({
          id: c.id,
          userId: c.fromUserId,
          user: c.fromUser,
          action: c.action,
          createdAt: c.createdAt,
        })),
      });
    }

    // Default: all connections (both directions)
    const [outgoing, incoming] = await Promise.all([
      prisma.connection.findMany({
        where: { fromUserId: currentUser.id },
        include: {
          toUser: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true, headline: true } },
        },
      }),
      prisma.connection.findMany({
        where: { toUserId: currentUser.id },
        include: {
          fromUser: { select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true, tier: true, subtype: true, headline: true } },
        },
      }),
    ]);

    return NextResponse.json({
      outgoing: outgoing.map((c) => ({
        id: c.id,
        userId: c.toUserId,
        user: c.toUser,
        action: c.action,
        createdAt: c.createdAt,
      })),
      incoming: incoming.map((c) => ({
        id: c.id,
        userId: c.fromUserId,
        user: c.fromUser,
        action: c.action,
        createdAt: c.createdAt,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch connections" }, { status: 500 });
  }
}
