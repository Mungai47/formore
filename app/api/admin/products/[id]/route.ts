import { isAdminAuthenticated } from "@/lib/admin-auth";
import { setProductActive, updateProduct } from "@/lib/database";
import { parseProductInput } from "@/lib/product-validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!await isAdminAuthenticated()) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }
    if (!isSameOrigin(request)) {
      return Response.json({ error: "Cross-origin changes are not allowed." }, { status: 403 });
    }

    const id = Number((await context.params).id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return Response.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const body = await readJson(request);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Send valid product data." }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    if (Object.keys(record).length === 1 && typeof record.active === "boolean") {
      const product = await setProductActive(id, record.active);
      return product
        ? Response.json(product)
        : Response.json({ error: "Product not found." }, { status: 404 });
    }

    const productInput = parseProductInput(body);
    if (!productInput) return Response.json({ error: "Check the product fields and try again." }, { status: 400 });

    const product = await updateProduct(id, productInput);
    return product
      ? Response.json(product)
      : Response.json({ error: "Product not found." }, { status: 404 });
  } catch (error) {
    console.error("Could not update admin product.", error);
    return Response.json({ error: "Product could not be updated." }, { status: 503 });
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
