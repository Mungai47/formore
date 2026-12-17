import "dotenv/config";
import { defineConfig } from "prisma/config";

const connectionUrl = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();

if (!connectionUrl) {
  throw new Error("DATABASE_URL is not configured. Set DATABASE_URL (or DIRECT_URL) before running Prisma.");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: connectionUrl,
  },
});
