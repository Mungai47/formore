import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import service from "../service.mts";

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

function adminCredentials() {
  const input = service.input();
  return {
    username: input.adminUsername,
    password: input.adminPassword?.expose(),
  };
}

export function adminCredentialsConfigured() {
  const { username, password } = adminCredentials();
  const strongProductionPassword = password !== undefined
    && password.length >= 12
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
  const validProductionPassword = process.env.NODE_ENV !== "production" || strongProductionPassword;
  return Boolean(username && password && validProductionPassword);
}

export function verifyAdminCredentials(username: string, password: string) {
  if (!adminCredentialsConfigured()) return false;
  const configured = adminCredentials();
  const usernameMatches = safeEqual(username, configured.username!);
  const passwordMatches = safeEqual(password, configured.password!);
  return usernameMatches && passwordMatches;
}

export async function createAdminSession() {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  const db = service.load().db.client;
  await db.orm.public.AdminSession
    .where((session) => session.expiresAt.lte(new Date()))
    .deleteAndCount();
  await db.orm.public.AdminSession.create({ tokenHash, expiresAt });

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

  const session = await service.load().db.client.orm.public.AdminSession
    .where((s) => s.tokenHash.eq(hashToken(token)))
    .where((s) => s.expiresAt.gt(new Date()))
    .first();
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
    await service.load().db.client.orm.public.AdminSession
      .where((session) => session.tokenHash.eq(hashToken(token)))
      .deleteAndCount();
  }
}
