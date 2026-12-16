import type { Category } from "../app/storefront-data";
import type { ProductInput } from "./database";

const categories: Category[] = ["Desktop", "Laptops", "Phones", "TVs", "Accessories"];

const defaultImages: Record<Category, string> = {
  Desktop: "photo-1587831990711-23ca6441447b",
  Laptops: "photo-1517336714731-489689fd1ca8",
  Phones: "photo-1523206489230-c012c64b2b48",
  TVs: "photo-1593359677879-a4bb92f829d1",
  Accessories: "photo-1527814050087-3793815479db",
};

export function parseProductInput(value: unknown): ProductInput | null {
  if (!value || typeof value !== "object") return null;

  const body = value as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const brand = typeof body.brand === "string" ? body.brand.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = body.category;
  const price = Number(body.price);
  const stock = Number(body.stock);
  const rating = Number(body.rating ?? 0);
  const reviewCount = Number(body.reviewCount ?? 0);
  const oldPrice = body.oldPrice === "" || body.oldPrice == null ? null : Number(body.oldPrice);
  const specs = Array.isArray(body.specs)
    ? body.specs.filter((spec): spec is string => typeof spec === "string").map((spec) => spec.trim()).filter(Boolean).slice(0, 20)
    : [];
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const badge = typeof body.badge === "string" ? body.badge.trim() : "";
  const imagePosition = typeof body.imagePosition === "string" ? body.imagePosition.trim() : "";
  const featured = typeof body.featured === "boolean" ? body.featured : false;
  const validImage = !image
    || /^photo-[a-zA-Z0-9-]+$/.test(image)
    || (() => {
      try {
        const url = new URL(image);
        return (url.protocol === "https:" || url.protocol === "http:") && image.length <= 1000;
      } catch {
        return false;
      }
    })();

  if (!name || name.length > 140 || !brand || brand.length > 80) return null;
  if (typeof category !== "string" || !categories.includes(category as Category)) return null;
  if (!Number.isInteger(price) || price < 0 || price > 100_000_000) return null;
  if (!Number.isInteger(stock) || stock < 0 || stock > 1_000_000) return null;
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) return null;
  if (!Number.isInteger(reviewCount) || reviewCount < 0 || reviewCount > 10_000_000) return null;
  if (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice < 0 || oldPrice > 100_000_000)) return null;
  if (!validImage || description.length > 2000 || badge.length > 80 || imagePosition.length > 80) return null;

  return {
    name,
    brand,
    category: category as Category,
    price,
    oldPrice,
    rating,
    reviewCount,
    badge: badge || null,
    image: image || defaultImages[category as Category],
    imagePosition: imagePosition || null,
    description,
    specs,
    featured,
    stock,
  };
}
