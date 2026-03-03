import { NextResponse } from "next/server";
import { confirmSignUp } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, code } = body;

    if (!email || !code) {
      return NextResponse.json(
        { error: "email and code are required" },
        { status: 400 }
      );
    }

    await confirmSignUp(email, code);

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Confirmation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
