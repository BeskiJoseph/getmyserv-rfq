-- Two domain tables. Additional CHECK constraints enforce core database invariants
-- even for writes outside the API.
CREATE TABLE "requests" (
    "id" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "budget" DECIMAL(12,2) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "description" VARCHAR(3000),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "requests_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "requests_title_length" CHECK (char_length(btrim("title")) >= 5),
    CONSTRAINT "requests_category_nonempty" CHECK (char_length(btrim("category")) > 0),
    CONSTRAINT "requests_city_nonempty" CHECK (char_length(btrim("city")) > 0),
    CONSTRAINT "requests_budget_positive" CHECK ("budget" > 0)
);

CREATE TABLE "quotes" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "provider_name" VARCHAR(120) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "delivery_days" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "quotes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "quotes_provider_nonempty" CHECK (char_length(btrim("provider_name")) > 0),
    CONSTRAINT "quotes_amount_positive" CHECK ("amount" > 0),
    CONSTRAINT "quotes_delivery_positive" CHECK ("delivery_days" IS NULL OR "delivery_days" > 0)
);

CREATE INDEX "requests_category_created_at_id_idx" ON "requests" ("category", "created_at", "id");
CREATE INDEX "requests_city_idx" ON "requests" ("city");
CREATE INDEX "requests_budget_idx" ON "requests" ("budget");
CREATE INDEX "requests_created_at_id_idx" ON "requests" ("created_at", "id");
CREATE INDEX "quotes_request_id_idx" ON "quotes" ("request_id");
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "requests" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;
