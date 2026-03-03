import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser, isAdmin } from "@/lib/auth-server";

export async function GET(request: Request) {
  try {
    // Auth check
    const authUser = await getAuthUser(request);
    if (!authUser || !isAdmin(authUser.cognitoId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Get filter from query params
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "pending";

    const users = await prisma.user.findMany({
      where: { status: status as "pending" | "approved" | "rejected" },
      include: { profile: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      applications: users.map((user) => ({
        id: user.id,
        cognitoId: user.cognitoId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        tier: user.tier,
        subtype: user.subtype,
        status: user.status,
        location: user.location,
        createdAt: user.createdAt,
        profile: user.profile,
      })),
      count: users.length,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}
