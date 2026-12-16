import { adminCredentialsConfigured, createAdminSession, verifyAdminCredentials } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Cross-origin changes are not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send valid JSON credentials." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Send valid JSON credentials." }, { status: 400 });
  }
  const credentials = body as { username?: unknown; password?: unknown };

  if (!adminCredentialsConfigured()) {
    return Response.json(
      { error: "Configure ADMIN_USERNAME and a unique ADMIN_PASSWORD of at least 12 characters." },
      { status: 503 },
    );
  }

  if (
    typeof credentials.username !== "string"
    || typeof credentials.password !== "string"
    || !verifyAdminCredentials(credentials.username, credentials.password)
  ) {
    return Response.json({ error: "Invalid username or password." }, { status: 401 });
  }

  try {
    await createAdminSession();
    return Response.json({ authenticated: true });
  } catch (error) {
    console.error("Could not create an admin session.", error);
    return Response.json({ error: "Admin login is unavailable. Check the PostgreSQL configuration." }, { status: 503 });
  }
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
