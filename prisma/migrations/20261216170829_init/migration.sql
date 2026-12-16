-- CreateTable
CREATE TABLE "products" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "old_price" INTEGER,
    "rating" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "badge" TEXT,
    "image" TEXT NOT NULL,
    "image_position" TEXT,
    "description" TEXT NOT NULL DEFAULT '',
    "specs" JSONB NOT NULL DEFAULT '[]',
    "brand" TEXT NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_sessions" (
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("token_hash")
);

-- CreateIndex
CREATE INDEX "products_active_category_idx" ON "products"("active", "category");

-- Preserve the data constraints from the existing PostgreSQL access layer.
ALTER TABLE "products"
    ADD CONSTRAINT "products_category_check"
        CHECK ("category" IN ('Desktop', 'Laptops', 'Phones', 'TVs', 'Accessories')),
    ADD CONSTRAINT "products_price_check"
        CHECK ("price" >= 0),
    ADD CONSTRAINT "products_old_price_check"
        CHECK ("old_price" IS NULL OR "old_price" >= 0),
    ADD CONSTRAINT "products_rating_check"
        CHECK ("rating" >= 0 AND "rating" <= 5),
    ADD CONSTRAINT "products_review_count_check"
        CHECK ("review_count" >= 0),
    ADD CONSTRAINT "products_stock_check"
        CHECK ("stock" >= 0);
