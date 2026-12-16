import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProduct, listProducts } from "@/lib/database";
import { parseProductInput } from "@/lib/product-validation";

export async function GET() {
  await connection();
  try {
    if (!await isAdminAuthenticated()) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    return Response.json(await listProducts(true), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load admin products.", error);
    return Response.json({ error: "Admin catalog is unavailable. Check the PostgreSQL configuration." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await isAdminAuthenticated()) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }
    if (!isSameOrigin(request)) {
      return Response.json({ error: "Cross-origin changes are not allowed." }, { status: 403 });
    }

    const body = await readJson(request);
    if (!body) return Response.json({ error: "Send valid product data." }, { status: 400 });
    const productInput = parseProductInput(body);
    if (!productInput) return Response.json({ error: "Check the product fields and try again." }, { status: 400 });

    return Response.json(await createProduct(productInput), { status: 201 });
  } catch (error) {
    console.error("Could not create admin product.", error);
    return Response.json({ error: "Product could not be saved." }, { status: 503 });
  }
}

async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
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
