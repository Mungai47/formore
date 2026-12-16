import "server-only";

import type { Product as DatabaseProduct } from "../generated/prisma/client";
import { prisma } from "./prisma";
import { products as seedProducts } from "../app/storefront-data";
import type { Category, Product } from "../app/storefront-data";

export type ManagedProduct = Product & {
  stock: number;
  active: boolean;
};

declare global {
  var foremoreDatabaseSetup: Promise<void> | undefined;
}

async function ensureSeedProducts() {
  if (!globalThis.foremoreDatabaseSetup) {
    globalThis.foremoreDatabaseSetup = (async () => {
      if (await prisma.product.count() === 0) {
        await prisma.product.createMany({
          data: seedProducts.map((product) => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            oldPrice: product.oldPrice ?? null,
            rating: product.rating,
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
          skipDuplicates: true,
        });
        await prisma.$executeRaw`
          SELECT setval(
            pg_get_serial_sequence('products', 'id'),
            COALESCE((SELECT MAX(id) FROM products), 1),
            EXISTS (SELECT 1 FROM products)
          )
        `;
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
  const products = await prisma.product.findMany({
    where: includeInactive ? undefined : { active: true },
    orderBy: { id: "asc" },
  });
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
    rating: product.rating,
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
  const created = await prisma.product.create({ data: toProductData(product) });
  return toManagedProduct(created);
}

export async function updateProduct(id: number, product: ProductInput) {
  await ensureSeedProducts();
  const updated = await prisma.product.updateMany({ where: { id }, data: toProductData(product) });
  if (updated.count === 0) return null;

  const productRecord = await prisma.product.findUniqueOrThrow({ where: { id } });
  return toManagedProduct(productRecord);
}

export async function setProductActive(id: number, active: boolean) {
  await ensureSeedProducts();
  const updated = await prisma.product.updateMany({ where: { id }, data: { active } });
  if (updated.count === 0) return null;

  const productRecord = await prisma.product.findUniqueOrThrow({ where: { id } });
  return toManagedProduct(productRecord);
}
