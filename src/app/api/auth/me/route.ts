import { NextResponse } from "next/server";
import { getDbUser } from "@/lib/auth-server";

export async function GET(request: Request) {
  try {
    const user = await getDbUser(request);

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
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
      status: user.status,
      profile: user.profile,
      createdAt: user.createdAt,
    });
  } catch {
    return NextResponse.json({ error: "Auth check failed" }, { status: 500 });
  }
}
