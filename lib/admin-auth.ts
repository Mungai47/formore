import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SESSION_COOKIE = "foremore-admin-session";
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function adminCredentialsConfigured() {
  const username = process.env.ADMIN_USERNAME ?? (process.env.NODE_ENV === "development" ? "Admin" : "");
  const password = process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === "development" ? "Admin" : "");
  const strongProductionPassword = password.length >= 12
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
  const validProductionPassword = process.env.NODE_ENV !== "production"
    || (password !== "Admin" && strongProductionPassword);
  return Boolean(username && password && validProductionPassword);
}

export function verifyAdminCredentials(username: string, password: string) {
  if (!adminCredentialsConfigured()) return false;
  const configuredUsername = process.env.ADMIN_USERNAME ?? "Admin";
  const configuredPassword = process.env.ADMIN_PASSWORD ?? "Admin";
  const usernameMatches = safeEqual(username, configuredUsername);
  const passwordMatches = safeEqual(password, configuredPassword);
  return usernameMatches && passwordMatches;
}

export async function createAdminSession() {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  await prisma.adminSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  await prisma.adminSession.create({ data: { tokenHash, expiresAt } });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function isAdminAuthenticated() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const session = await prisma.adminSession.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { tokenHash: true },
  });
  return Boolean(session);
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  if (token) {
    await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}
