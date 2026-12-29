import "reflect-metadata";
import { Test } from "@nestjs/testing";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { CATEGORIES, CITIES, type RequestItem } from "@rfq/shared";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { configureApp } from "../src/app.setup";
import { getEnvironment } from "../src/config/environment";
import { PrismaService } from "../src/prisma/prisma.service";
import { getTestDatabaseUrl } from "./test-database";

const base = "/api/v1/requests";
const valid = {
  title: "Sample office website",
  category: "IT & Technology",
  budget: "4500.50",
  city: "Dubai",
};
const ids: string[] = [];
let app: NestExpressApplication;
let prisma: PrismaService;
let first: RequestItem;
let second: RequestItem;
let third: RequestItem;

beforeAll(async () => {
  process.env.DATABASE_URL = getTestDatabaseUrl();
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, getEnvironment());
  await app.init();
  prisma = app.get(PrismaService);

  // Refuse an occupied DB instead of clearing data that may belong to another run.
  if ((await prisma.request.count()) || (await prisma.quote.count())) {
    throw new Error(
      "Integration tests require an empty dedicated _test database",
    );
  }

  async function fixture(
    title: string,
    category: string,
    city: string,
    budget: string,
  ): Promise<RequestItem> {
    const row = await prisma.request.create({
      data: { title, category, city, budget },
    });
    ids.push(row.id);
    return {
      ...row,
      budget: row.budget.toFixed(2),
      currency: "AED",
      quoteCount: 0,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  first = await fixture(
    "Fixture website 100% complete",
    "IT & Technology",
    "Dubai",
    "5000.00",
  );
  second = await fixture(
    "Fixture tax review",
    "Accounting & Finance",
    "Sharjah",
    "1500.00",
  );
  third = await fixture(
    "Fixture cloud consultation",
    "IT & Technology",
    "Dubai",
    "8500.00",
  );

  await prisma.quote.createMany({
    data: [
      {
        requestId: first.id,
        providerName: "Sample Provider A",
        amount: "4200.00",
      },
      {
        requestId: first.id,
        providerName: "Sample Provider B",
        amount: "4700.00",
      },
      {
        requestId: second.id,
        providerName: "Sample Provider C",
        amount: "1400.00",
      },
    ],
  });
});

afterAll(async () => {
  try {
    if (prisma && ids.length) {
      await prisma.$transaction([
        prisma.quote.deleteMany({ where: { requestId: { in: ids } } }),
        prisma.request.deleteMany({ where: { id: { in: ids } } }),
      ]);
    }
  } finally {
    await app?.close();
  }
});

describe("Request API (real PostgreSQL)", () => {
  it("creates and persists a request with exact AED budget and zero quotes", async () => {
    const response = await request(app.getHttpServer())
      .post(base)
      .send({ ...valid, title: "  Sample office website  " })
      .expect(201);
    ids.push(response.body.id);
    expect(response.body).toMatchObject({
      ...valid,
      currency: "AED",
      quoteCount: 0,
      description: null,
    });
    const row = await prisma.request.findUniqueOrThrow({
      where: { id: response.body.id },
      include: { _count: { select: { quotes: true } } },
    });
    expect(row.budget.toFixed(2)).toBe("4500.50");
    expect(row._count.quotes).toBe(0);
  });

  it("accepts a conventional numeric JSON budget without rounding", async () => {
    const response = await request(app.getHttpServer())
      .post(base)
      .send({ ...valid, budget: 125.25 })
      .expect(201);
    ids.push(response.body.id);
    expect(response.body.budget).toBe("125.25");
  });

  it("lists requests, including database-driven counts and pagination metadata", async () => {
    const response = await request(app.getHttpServer()).get(base).expect(200);
    expect(response.body.meta).toMatchObject({
      page: 1,
      limit: 12,
      total: await prisma.request.count(),
      totalPages: 1,
    });
    const row = response.body.data.find(
      (item: RequestItem) => item.id === first.id,
    );
    expect(row.quoteCount).toBe(2);
    expect(row).not.toHaveProperty("quotes");
    expect(row).not.toHaveProperty("_count");
    expect(
      response.body.data.find((item: RequestItem) => item.id === third.id)
        .quoteCount,
    ).toBe(0);
  });

  it("filters by category in the database", async () => {
    const response = await request(app.getHttpServer())
      .get(base)
      .query({ category: second.category })
      .expect(200);
    expect(response.body.data.map((row: RequestItem) => row.id)).toEqual([
      second.id,
    ]);
    expect(response.body.meta.total).toBe(1);
  });

  it("combines city, category, search and budget filters", async () => {
    const response = await request(app.getHttpServer())
      .get(base)
      .query({
        city: first.city,
        category: first.category,
        search: "FIXTURE",
        minBudget: "4000",
        maxBudget: "6000",
      })
      .expect(200);
    expect(response.body.data.map((row: RequestItem) => row.id)).toEqual([
      first.id,
    ]);
  });

  it("treats wildcard characters in search as literal text", async () => {
    const response = await request(app.getHttpServer())
      .get(base)
      .query({ search: "%" })
      .expect(200);
    expect(response.body.data.map((row: RequestItem) => row.id)).toEqual([
      first.id,
    ]);
  });

  it("sorts by budget and supports bounded pagination", async () => {
    const a = await request(app.getHttpServer())
      .get(base)
      .query({ sort: "budget-desc", limit: 1, page: 1 })
      .expect(200);
    const b = await request(app.getHttpServer())
      .get(base)
      .query({ sort: "budget-desc", limit: 1, page: 2 })
      .expect(200);
    expect(a.body.data[0].id).toBe(third.id);
    expect(b.body.data[0].id).toBe(first.id);
    expect(a.body.meta.totalPages).toBe(a.body.meta.total);
  });

  it("sorts by real relational quotation count", async () => {
    const response = await request(app.getHttpServer())
      .get(base)
      .query({ sort: "most-quoted" })
      .expect(200);
    expect(
      response.body.data.slice(0, 2).map((row: RequestItem) => row.id),
    ).toEqual([first.id, second.id]);
  });

  it("returns an empty result with zero pages", async () => {
    const response = await request(app.getHttpServer())
      .get(base)
      .query({ search: "no-such-fixture-7a2c" })
      .expect(200);
    expect(response.body).toEqual({
      data: [],
      meta: { page: 1, limit: 12, total: 0, totalPages: 0 },
    });
  });

  it("returns detail and real quote count for a known ID", async () => {
    const response = await request(app.getHttpServer())
      .get(`${base}/${first.id}`)
      .expect(200);
    expect(response.body).toMatchObject({
      id: first.id,
      quoteCount: 2,
      budget: "5000.00",
    });
  });

  it("returns sanitized 404 for a missing request", async () => {
    const response = await request(app.getHttpServer())
      .get(`${base}/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`)
      .expect(404);
    expect(response.body).toMatchObject({
      code: "NOT_FOUND",
      message: "Request not found",
    });
    expect(response.body).not.toHaveProperty("stack");
  });

  it.each([
    ["title", { title: "   " }],
    ["budget", { budget: "-1" }],
    ["budget", { budget: "0.00" }],
    ["budget", { budget: "1.001" }],
    ["budget", { budget: "10000000000.00" }],
    ["category", { category: "invalid" }],
    ["city", { city: "invalid" }],
    ["quoteCount", { quoteCount: 99 }],
  ])("rejects invalid %s without inserting data", async (field, overrides) => {
    const count = await prisma.request.count();
    const response = await request(app.getHttpServer())
      .post(base)
      .send({ ...valid, ...overrides })
      .expect(400);
    expect(response.body).toMatchObject({
      statusCode: 400,
      code: "VALIDATION_ERROR",
      errors: expect.arrayContaining([expect.objectContaining({ field })]),
    });
    expect(await prisma.request.count()).toBe(count);
    expect(response.headers["x-request-id"]).toBe(response.body.requestId);
  });

  it.each([
    { page: "0" },
    { limit: "51" },
    { sort: "rawSQL" },
    { minBudget: "not-a-number", maxBudget: "5000" },
    { minBudget: "1000", maxBudget: "10" },
    { unknown: "true" },
  ])("rejects malformed or unsupported query parameters: %j", async (query) => {
    await request(app.getHttpServer()).get(base).query(query).expect(400);
  });

  it("rejects malformed UUIDs", async () => {
    await request(app.getHttpServer()).get(`${base}/not-a-uuid`).expect(400);
  });

  it("rejects malformed JSON and oversized JSON", async () => {
    const malformed = await request(app.getHttpServer())
      .post(base)
      .set("Content-Type", "application/json")
      .send("{")
      .expect(400);
    expect(malformed.body).toMatchObject({ statusCode: 400 });
    const large = await request(app.getHttpServer())
      .post(base)
      .send({ ...valid, description: "x".repeat(40_000) })
      .expect(413);
    expect(large.body).toMatchObject({ statusCode: 413 });
  });

  it("exposes catalog and real marketplace statistics", async () => {
    const categories = await request(app.getHttpServer())
      .get("/api/v1/categories")
      .expect(200);
    const cities = await request(app.getHttpServer())
      .get("/api/v1/cities")
      .expect(200);
    const stats = await request(app.getHttpServer())
      .get("/api/v1/stats")
      .expect(200);
    expect(categories.body.data).toEqual(CATEGORIES);
    expect(cities.body.data).toEqual(CITIES);
    expect(stats.body).toEqual({
      totalRequests: await prisma.request.count(),
      totalQuotes: 3,
      cities: 2,
      categories: 2,
    });
  });

  it("exposes the health endpoint, OpenAPI document, and security response headers", async () => {
    const health = await request(app.getHttpServer())
      .get("/api/v1/health")
      .set("Origin", getEnvironment().WEB_ORIGIN)
      .expect(200);
    expect(health.body).toEqual({ status: "ok", database: "reachable" });
    expect(health.headers["x-content-type-options"]).toBe("nosniff");
    expect(health.headers["access-control-allow-origin"]).toBe(
      getEnvironment().WEB_ORIGIN,
    );
    expect(health.headers["x-request-id"]).toBeDefined();
    const doc = await request(app.getHttpServer())
      .get("/api/docs-json")
      .expect(200);
    expect(doc.body.paths[base].post).toBeDefined();
    expect(doc.body.paths[base].get).toBeDefined();
  });
  it("rejects missing required fields with field-specific errors", async () => {
    const response = await request(app.getHttpServer())
      .post(base)
      .send({})
      .expect(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining(
        ["title", "category", "budget", "city"].map((field) =>
          expect.objectContaining({ field }),
        ),
      ),
    );
  });

  it("does not grant a foreign browser origin CORS permission", async () => {
    const foreignOrigin = "https://untrusted.example";
    const response = await request(app.getHttpServer())
      .get(base)
      .set("Origin", foreignOrigin)
      .expect(200);
    expect(response.headers["access-control-allow-origin"]).not.toBe(
      foreignOrigin,
    );
  });

  it("rate limits repeated request creation attempts", async () => {
    const count = await prisma.request.count();
    let limited = false;
    for (let index = 0; index < 35; index++) {
      const response = await request(app.getHttpServer())
        .post(base)
        .send({ ...valid, budget: "0" });
      if (response.status === 429) {
        expect(response.body).toMatchObject({
          statusCode: 429,
          code: "RATE_LIMITED",
        });
        limited = true;
        break;
      }
      expect(response.status).toBe(400);
    }
    expect(limited).toBe(true);
    expect(await prisma.request.count()).toBe(count);
  });
});
