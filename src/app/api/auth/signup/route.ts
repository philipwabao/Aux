import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { signUp } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, firstName, lastName } = body;

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "email, password, firstName, and lastName are required" },
        { status: 400 }
      );
    }

    // 1. Create user in Cognito
    const cognitoId = await signUp({ email, password, firstName, lastName });

    // 2. Generate a username from email (before @)
    const baseUsername = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    let username = baseUsername;
    let attempt = 0;
    while (await prisma.user.findUnique({ where: { username } })) {
      attempt++;
      username = `${baseUsername}${attempt}`;
    }

    // 3. Create user in database with status: pending
    const user = await prisma.user.create({
      data: {
        cognitoId,
        email,
        firstName,
        lastName,
        username,
        tier: "talent", // default, updated during verify
        status: "pending",
      },
    });

    // 4. Create empty profile
    await prisma.profile.create({
      data: { userId: user.id },
    });

    return NextResponse.json(
      {
        id: user.id,
        cognitoId,
        email: user.email,
        username: user.username,
        status: user.status,
        message: "Account created. Check your email for a verification code.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Signup failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
