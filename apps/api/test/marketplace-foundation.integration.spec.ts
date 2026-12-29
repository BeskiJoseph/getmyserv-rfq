import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { getTestDatabaseUrl } from "./test-database";

const ownerId = randomUUID();
const providerId = randomUUID();
const alternateId = randomUUID();
const demoId = randomUUID();
const requestId = randomUUID();
const quoteId = randomUUID();
const userIds = [ownerId, providerId, alternateId, demoId];
const requestIds = [requestId];
const quoteIds = [quoteId];
const email = (id: string) => `${id}@example.invalid`;
const account = (id: string) => ({
  id,
  email: email(id),
  displayName: "Test Customer",
  passwordHash: "database-fixture-not-an-authentication-hash",
});
const requestData = {
  title: "Database fixture request",
  category: "IT & Technology",
  budget: "1250.50",
  city: "Dubai",
};
let prisma: PrismaClient;

beforeAll(async () => {
  prisma = new PrismaClient({ datasourceUrl: getTestDatabaseUrl() });
  await prisma.$connect();
  const counts = await Promise.all([
    prisma.user.count(),
    prisma.request.count(),
    prisma.quote.count(),
    prisma.favorite.count(),
    prisma.session.count(),
    prisma.notification.count(),
  ]);
  if (counts.some(Boolean)) {
    throw new Error(
      "Foundation tests require an empty dedicated _test database",
    );
  }
  await prisma.$transaction([
    prisma.user.createMany({
      data: [
        account(ownerId),
        account(providerId),
        account(alternateId),
        {
          id: demoId,
          email: email(demoId),
          displayName: "Disabled demo profile",
          isDemo: true,
        },
      ],
    }),
    prisma.request.create({
      data: { id: requestId, ownerId, ...requestData },
    }),
    prisma.quote.create({
      data: {
        id: quoteId,
        requestId,
        providerId,
        providerName: "Test Customer",
        amount: "1100.25",
      },
    }),
  ]);
});

afterAll(async () => {
  if (!prisma) return;
  try {
    await prisma.$transaction([
      prisma.notification.deleteMany({
        where: { recipientId: { in: userIds } },
      }),
      prisma.favorite.deleteMany({ where: { userId: { in: userIds } } }),
      prisma.session.deleteMany({ where: { userId: { in: userIds } } }),
      prisma.quote.deleteMany({ where: { id: { in: quoteIds } } }),
      prisma.request.deleteMany({ where: { id: { in: requestIds } } }),
      prisma.user.deleteMany({ where: { id: { in: userIds } } }),
    ]);
  } finally {
    await prisma.$disconnect();
  }
});

describe("Marketplace V2 relational foundation", () => {
  it("preserves exact money and resolves request ownership and quote provider", async () => {
    const row = await prisma.request.findUniqueOrThrow({
      where: { id: requestId },
      include: { owner: true, quotes: { include: { provider: true } } },
    });
    expect(row.owner?.id).toBe(ownerId);
    expect(row.status).toBe("OPEN");
    expect(row.budget.toFixed(2)).toBe("1250.50");
    expect(row.quotes).toHaveLength(1);
    expect(row.quotes[0]?.provider?.id).toBe(providerId);
    expect(row.quotes[0]?.amount.toFixed(2)).toBe("1100.25");
  });

  it("rejects noncanonical email, duplicate email and missing real-account hash", async () => {
    await expect(
      prisma.user.create({
        data: { ...account(randomUUID()), email: "Mixed@example.invalid" },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.user.create({
        data: { ...account(randomUUID()), email: email(ownerId) },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
    await expect(
      prisma.user.create({
        data: { ...account(randomUUID()), passwordHash: null },
      }),
    ).rejects.toThrow();
  });

  it("allows disabled demo profiles but rejects login credentials on them", async () => {
    const demo = await prisma.user.findUniqueOrThrow({ where: { id: demoId } });
    expect(demo.isDemo).toBe(true);
    expect(demo.passwordHash).toBeNull();
    await expect(
      prisma.user.update({
        where: { id: demoId },
        data: { passwordHash: "not-a-real-secret" },
      }),
    ).rejects.toThrow();
  });

  it("enforces closed timestamp consistency and supports closing a request", async () => {
    await expect(
      prisma.request.update({
        where: { id: requestId },
        data: { status: "CLOSED" },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.request.update({
        where: { id: requestId },
        data: { closedAt: new Date() },
      }),
    ).rejects.toThrow();
    const closed = await prisma.request.update({
      where: { id: requestId },
      data: { status: "CLOSED", closedAt: new Date() },
    });
    expect(closed.status).toBe("CLOSED");
    expect(closed.closedAt).not.toBeNull();
    await prisma.request.update({
      where: { id: requestId },
      data: { status: "OPEN", closedAt: null },
    });
  });

  it("enforces one quote per provider and request, while allowing another provider", async () => {
    const data = {
      requestId,
      providerName: "Test Customer",
      amount: "1200.00",
    };
    await expect(
      prisma.quote.create({ data: { ...data, providerId } }),
    ).rejects.toMatchObject({ code: "P2002" });
    const id = randomUUID();
    quoteIds.push(id);
    await prisma.quote.create({
      data: { ...data, id, providerId: alternateId },
    });
    expect(await prisma.quote.count({ where: { requestId } })).toBe(2);
  });

  it("retains ownerless legacy rows and multiple legacy quotes", async () => {
    const id = randomUUID();
    requestIds.push(id);
    const legacy = await prisma.request.create({
      data: { id, ...requestData },
    });
    const legacyQuotes = [randomUUID(), randomUUID()];
    quoteIds.push(...legacyQuotes);
    await prisma.quote.createMany({
      data: legacyQuotes.map((quote) => ({
        id: quote,
        requestId: id,
        providerName: "Legacy sample",
        amount: "100.00",
      })),
    });
    expect(legacy.ownerId).toBeNull();
    expect(
      await prisma.quote.count({ where: { requestId: id, providerId: null } }),
    ).toBe(2);
  });

  it("rejects orphan owners and providers", async () => {
    await expect(
      prisma.request.create({
        data: { ...requestData, ownerId: randomUUID() },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
    await expect(
      prisma.quote.create({
        data: {
          requestId,
          providerId: randomUUID(),
          providerName: "Missing provider",
          amount: "100.00",
        },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
  });

  it("prevents duplicate favorites and allows each user a separate favorite", async () => {
    await prisma.favorite.create({ data: { userId: providerId, requestId } });
    await expect(
      prisma.favorite.create({ data: { userId: providerId, requestId } }),
    ).rejects.toMatchObject({ code: "P2002" });
    await prisma.favorite.create({ data: { userId: alternateId, requestId } });
    expect(await prisma.favorite.count({ where: { requestId } })).toBe(2);
  });

  it("enforces session hash uniqueness, valid expiry and revocation timestamps", async () => {
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + 60_000);
    const tokenHash = "a".repeat(64);
    const session = await prisma.session.create({
      data: { userId: providerId, tokenHash, createdAt, expiresAt },
    });
    await expect(
      prisma.session.create({
        data: { userId: alternateId, tokenHash, createdAt, expiresAt },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
    await expect(
      prisma.session.create({
        data: {
          userId: providerId,
          tokenHash: "invalid",
          createdAt,
          expiresAt,
        },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.session.create({
        data: {
          userId: providerId,
          tokenHash: "b".repeat(64),
          createdAt,
          expiresAt: createdAt,
        },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date(createdAt.getTime() - 1) },
      }),
    ).rejects.toThrow();
    const revoked = await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: createdAt },
    });
    expect(revoked.revokedAt).toEqual(createdAt);
  });

  it("deduplicates quote notifications and preserves quote relationship", async () => {
    const data = { recipientId: ownerId, quoteId };
    const notification = await prisma.notification.create({ data });
    await expect(prisma.notification.create({ data })).rejects.toMatchObject({
      code: "P2002",
    });
    await expect(
      prisma.notification.update({
        where: { id: notification.id },
        data: { readAt: new Date(notification.createdAt.getTime() - 1) },
      }),
    ).rejects.toThrow();
    const read = await prisma.notification.update({
      where: { id: notification.id },
      data: { readAt: new Date() },
      include: { quote: true },
    });
    expect(read.readAt).not.toBeNull();
    expect(read.quote.requestId).toBe(requestId);
  });

  it("prevents deleting users with owned marketplace history", async () => {
    await expect(
      prisma.user.delete({ where: { id: ownerId } }),
    ).rejects.toMatchObject({ code: "P2003" });
    await expect(
      prisma.user.delete({ where: { id: providerId } }),
    ).rejects.toMatchObject({ code: "P2003" });
  });
});
