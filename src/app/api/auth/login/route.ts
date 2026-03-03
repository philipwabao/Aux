import { NextResponse } from "next/server";
import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "email and password are required" },
        { status: 400 }
      );
    }

    // 1. Authenticate with Cognito
    const session = await signIn(email, password);
    const idToken = session.getIdToken().getJwtToken();
    const accessToken = session.getAccessToken().getJwtToken();
    const cognitoId = session.getIdToken().payload.sub as string;

    // 2. Get user from database
    const user = await prisma.user.findUnique({
      where: { cognitoId },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found in database" },
        { status: 404 }
      );
    }

    // 3. Return tokens + user data
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        tier: user.tier,
        subtype: user.subtype,
        status: user.status,
      },
      tokens: {
        idToken,
        accessToken,
      },
    });

    // 4. Set HTTP-only cookie for server-side auth
    response.cookies.set("id_token", idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600, // 1 hour
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
