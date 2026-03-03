import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-server";

// ── GET /api/users/[id] — Get user profile ───────────────

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get connection counts
    const connectionCount = await prisma.connection.count({
      where: {
        OR: [{ fromUserId: id }, { toUserId: id }],
      },
    });

    // Check relationship with requesting user
    const requestingUser = await prisma.user.findUnique({
      where: { cognitoId: authUser.cognitoId },
    });

    let relationshipStatus = "none";
    if (requestingUser && requestingUser.id !== id) {
      const outgoing = await prisma.connection.findUnique({
        where: {
          fromUserId_toUserId: {
            fromUserId: requestingUser.id,
            toUserId: id,
          },
        },
      });
      const incoming = await prisma.connection.findUnique({
        where: {
          fromUserId_toUserId: {
            fromUserId: id,
            toUserId: requestingUser.id,
          },
        },
      });

      if (outgoing && incoming) relationshipStatus = "match";
      else if (outgoing) relationshipStatus = "outgoing";
    }

    return NextResponse.json({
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
      discoverable: user.discoverable,
      connectionCount,
      relationshipStatus,
      profile: user.profile,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

// ── PATCH /api/users/[id] — Update profile ───────────────

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;

    // Verify the user is updating their own profile
    const dbUser = await prisma.user.findUnique({ where: { cognitoId: authUser.cognitoId } });
    if (!dbUser || dbUser.id !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    // Separate user fields from profile fields
    const userFields: Record<string, unknown> = {};
    const profileFields: Record<string, unknown> = {};

    const USER_KEYS = [
      "firstName", "lastName", "username", "avatarUrl", "tier", "subtype",
      "headline", "intent", "location", "discoverable",
    ];
    const PROFILE_KEYS = [
      "bio", "accomplishment", "scholar", "github",
      "orgName", "orgRole", "orgStage", "orgBuilding", "orgLookingFor",
      "skills", "yearsExperience", "currentStatus", "education", "workExperience", "talentLookingFor",
      "investFocus", "stagePreference", "checkSize", "portfolioHighlight",
    ];

    for (const [key, value] of Object.entries(body)) {
      if (USER_KEYS.includes(key)) userFields[key] = value;
      if (PROFILE_KEYS.includes(key)) profileFields[key] = value;
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: userFields,
    });

    // Update profile
    if (Object.keys(profileFields).length > 0) {
      await prisma.profile.upsert({
        where: { userId: id },
        update: profileFields,
        create: { userId: id, ...profileFields },
      });
    }

    const profile = await prisma.profile.findUnique({ where: { userId: id } });

    return NextResponse.json({
      ...updatedUser,
      profile,
    });
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
