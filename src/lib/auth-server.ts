import { createRemoteJWKSet, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

// ── Types ────────────────────────────────────────────────

export interface AuthUser {
  cognitoId: string;
  email: string;
  firstName: string;
  lastName: string;
}

// ── JWKS (Cognito public keys for token verification) ────

const region = process.env.NEXT_PUBLIC_COGNITO_REGION ?? "us-east-1";
const poolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID ?? "";
const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID ?? "";

const JWKS_URL = `https://cognito-idp.${region}.amazonaws.com/${poolId}/.well-known/jwks.json`;
const ISSUER = `https://cognito-idp.${region}.amazonaws.com/${poolId}`;

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS() {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(JWKS_URL));
  }
  return jwks;
}

// ── Verify ID Token ──────────────────────────────────────

export async function verifyIdToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, getJWKS(), {
    issuer: ISSUER,
    audience: clientId,
  });

  return {
    cognitoId: payload.sub as string,
    email: payload.email as string,
    firstName: (payload.given_name ?? payload["custom:given_name"] ?? "") as string,
    lastName: (payload.family_name ?? payload["custom:family_name"] ?? "") as string,
  };
}

// ── Get Authenticated User from Request ──────────────────

export async function getAuthUser(request: Request): Promise<AuthUser | null> {
  // Try Authorization header first
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      return await verifyIdToken(authHeader.slice(7));
    } catch {
      return null;
    }
  }

  // Fallback: try cookie
  const cookieStore = await cookies();
  const token = cookieStore.get("id_token")?.value;
  if (token) {
    try {
      return await verifyIdToken(token);
    } catch {
      return null;
    }
  }

  return null;
}

// ── Get DB User from Auth ────────────────────────────────

export async function getDbUser(request: Request) {
  const authUser = await getAuthUser(request);
  if (!authUser) return null;

  const user = await prisma.user.findUnique({
    where: { cognitoId: authUser.cognitoId },
    include: { profile: true },
  });

  return user;
}

// ── Admin Check ──────────────────────────────────────────

const adminIds = (process.env.ADMIN_USER_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

export function isAdmin(cognitoId: string): boolean {
  return adminIds.includes(cognitoId);
}
