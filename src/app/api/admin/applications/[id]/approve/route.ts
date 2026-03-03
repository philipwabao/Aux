import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser, isAdmin } from "@/lib/auth-server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || !isAdmin(authUser.cognitoId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;

    const user = await prisma.user.update({
      where: { id },
      data: { status: "approved" },
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      status: user.status,
      message: "Application approved",
    });
  } catch {
    return NextResponse.json({ error: "Failed to approve application" }, { status: 500 });
  }
}
