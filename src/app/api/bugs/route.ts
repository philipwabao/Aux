import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser, isAdmin } from "@/lib/auth-server";

// Generate a unique 8-char alphanumeric bug code
function generateBugCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1 to avoid confusion
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BUG-${code}`;
}

// ── POST /api/bugs — Submit bug report ───────────────────

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { description, pageUrl, email } = body;

    if (!description || typeof description !== "string" || description.trim().length === 0) {
      return NextResponse.json({ error: "Description is required" }, { status: 400 });
    }

    // Try to get authenticated user (optional)
    let userId: string | null = null;
    let userEmail = email ?? "";
    try {
      const authUser = await getAuthUser(request);
      if (authUser) {
        const dbUser = await prisma.user.findUnique({
          where: { cognitoId: authUser.cognitoId },
        });
        if (dbUser) {
          userId = dbUser.id;
          userEmail = dbUser.email;
        }
      }
    } catch {
      // Auth is optional for bug reports
    }

    // Generate unique bug code
    let code = generateBugCode();
    let attempts = 0;
    while (await prisma.bugReport.findUnique({ where: { code } })) {
      code = generateBugCode();
      attempts++;
      if (attempts > 10) break;
    }

    const report = await prisma.bugReport.create({
      data: {
        code,
        userId,
        email: userEmail,
        description: description.trim(),
        pageUrl: pageUrl ?? "",
        status: "open",
      },
    });

    return NextResponse.json(
      { code: report.code, message: "Bug report submitted" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to submit bug report" }, { status: 500 });
  }
}

// ── GET /api/bugs — List bug reports (admin only) ────────

export async function GET(request: Request) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || !isAdmin(authUser.cognitoId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // open | resolved | dismissed

    const where = status ? { status: status as "open" | "resolved" | "dismissed" } : {};

    const reports = await prisma.bugReport.findMany({
      where,
      include: {
        user: { select: { firstName: true, lastName: true, email: true, tier: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      reports: reports.map((r) => ({
        id: r.id,
        code: r.code,
        description: r.description,
        pageUrl: r.pageUrl,
        email: r.user?.email ?? r.email,
        userName: r.user ? `${r.user.firstName} ${r.user.lastName}` : null,
        userTier: r.user?.tier ?? null,
        status: r.status,
        createdAt: r.createdAt,
      })),
      count: reports.length,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch bug reports" }, { status: 500 });
  }
}

// ── PATCH /api/bugs — Update bug status (admin only) ─────

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || !isAdmin(authUser.cognitoId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "id and status are required" }, { status: 400 });
    }

    const validStatuses = ["open", "resolved", "dismissed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `status must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const report = await prisma.bugReport.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      id: report.id,
      code: report.code,
      status: report.status,
    });
  } catch {
    return NextResponse.json({ error: "Failed to update bug report" }, { status: 500 });
  }
}
