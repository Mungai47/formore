import { destroyAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return Response.json({ error: "Cross-origin changes are not allowed." }, { status: 403 });
      }
    } catch {
      return Response.json({ error: "Cross-origin changes are not allowed." }, { status: 403 });
    }
  }
  try {
    await destroyAdminSession();
    return Response.json({ authenticated: false });
  } catch (error) {
    console.error("Could not close the admin session.", error);
    return Response.json({ error: "Could not close the admin session." }, { status: 503 });
  }
}
