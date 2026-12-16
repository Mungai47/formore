import { connection } from "next/server";
import { listProducts } from "@/lib/database";

export async function GET() {
  await connection();
  try {
    const products = await listProducts();
    const publicProducts = products.map(({ stock, ...product }) => ({
      ...product,
      inStock: stock > 0,
    }));
    return Response.json(publicProducts, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load the public product catalog.", error);
    return Response.json(
      { error: "The product catalog is unavailable. Check the PostgreSQL configuration." },
      { status: 503 },
    );
  }
}
