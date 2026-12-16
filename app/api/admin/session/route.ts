import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  try {
    return Response.json({ authenticated: await isAdminAuthenticated() });
  } catch (error) {
    console.error("Could not validate the admin session.", error);
    return Response.json({ error: "Admin authentication is unavailable." }, { status: 503 });
  }
}
