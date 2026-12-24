import "server-only";

import type { Models } from "../src/prisma/contract";
import { getDb } from "./prisma";
import { products as seedProducts } from "../app/storefront-data";
import type { Category, Product } from "../app/storefront-data";

export type ManagedProduct = Product & {
  stock: number;
  active: boolean;
};

type DatabaseProduct = Models.public_Product;

declare global {
  var foremoreDatabaseSetup: Promise<void> | undefined;
}

async function ensureSeedProducts() {
  if (!globalThis.foremoreDatabaseSetup) {
    globalThis.foremoreDatabaseSetup = (async () => {
      const db = getDb();
      const { total } = await db.orm.public.Product.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      if (total === 0) {
        await db.orm.public.Product.createAll(
          seedProducts.map((product) => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            oldPrice: product.oldPrice ?? null,
            rating: String(product.rating),
            reviewCount: product.reviewCount,
            badge: product.badge ?? null,
            image: product.image,
            imagePosition: product.imagePosition ?? null,
            description: product.description,
            specs: product.specs,
            brand: product.brand,
            featured: product.featured ?? false,
            stock: 0,
            active: true,
          })),
          { onConflict: "skip" },
        );
        await db.execute(
          db.raw.sql`
            SELECT setval(
              pg_get_serial_sequence('products', 'id'),
              COALESCE((SELECT MAX(id) FROM products), 1),
              EXISTS (SELECT 1 FROM products)
            )
          `.affectedCount().build(),
        );
      }
    })().catch((error: unknown) => {
      globalThis.foremoreDatabaseSetup = undefined;
      throw error;
    });
  }

  await globalThis.foremoreDatabaseSetup;
}

const categories: readonly Category[] = ["Desktop", "Laptops", "Phones", "TVs", "Accessories"];

function toCategory(value: string): Category {
  const category = categories.find((candidate) => candidate === value);
  if (!category) {
    throw new Error(`Unknown product category in database: ${value}`);
  }
  return category;
}

function toManagedProduct(row: DatabaseProduct): ManagedProduct {
  const specs = Array.isArray(row.specs)
    ? row.specs.filter((spec): spec is string => typeof spec === "string")
    : [];

  return {
    id: row.id,
    name: row.name,
    category: toCategory(row.category),
    price: row.price,
    oldPrice: row.oldPrice ?? undefined,
    rating: Number(row.rating),
    reviewCount: row.reviewCount,
    badge: row.badge ?? undefined,
    image: row.image,
    imagePosition: row.imagePosition ?? undefined,
    description: row.description,
    specs,
    brand: row.brand,
    featured: row.featured,
    stock: row.stock,
    active: row.active,
  };
}

export async function listProducts(includeInactive = false) {
  await ensureSeedProducts();
  const db = getDb();
  const products = includeInactive
    ? await db.orm.public.Product.orderBy((product) => product.id.asc()).all()
    : await db.orm.public.Product
        .where((product) => product.active.eq(true))
        .orderBy((product) => product.id.asc())
        .all();
  return products.map(toManagedProduct);
}

export type ProductInput = {
  name: string;
  category: Category;
  price: number;
  oldPrice: number | null;
  rating: number;
  reviewCount: number;
  badge: string | null;
  image: string;
  imagePosition: string | null;
  description: string;
  specs: string[];
  brand: string;
  featured: boolean;
  stock: number;
};

function toProductData(product: ProductInput) {
  return {
    name: product.name,
    category: product.category,
    price: product.price,
    oldPrice: product.oldPrice,
    rating: String(product.rating),
    reviewCount: product.reviewCount,
    badge: product.badge,
    image: product.image,
    imagePosition: product.imagePosition,
    description: product.description,
    specs: product.specs,
    brand: product.brand,
    featured: product.featured,
    stock: product.stock,
  };
}

export async function createProduct(product: ProductInput) {
  await ensureSeedProducts();
  const created = await getDb().orm.public.Product.create(toProductData(product));
  return toManagedProduct(created);
}

export async function updateProduct(id: number, product: ProductInput) {
  await ensureSeedProducts();
  const updatedCount = await getDb().orm.public.Product
    .where({ id })
    .updateAndCount(toProductData(product));
  if (updatedCount === 0) return null;

  const productRecord = await getDb().orm.public.Product.first({ id });
  if (!productRecord) return null;
  return toManagedProduct(productRecord);
}

export async function setProductActive(id: number, active: boolean) {
  await ensureSeedProducts();
  const updatedCount = await getDb().orm.public.Product
    .where({ id })
    .updateAndCount({ active });
  if (updatedCount === 0) return null;

  const productRecord = await getDb().orm.public.Product.first({ id });
  if (!productRecord) return null;
  return toManagedProduct(productRecord);
}
