import { PrismaClient, type Prisma } from "@prisma/client";
import type { Category, City } from "@rfq/shared";

type SampleRequest = {
  title: string;
  category: Category;
  city: City;
  budget: string;
  description: string;
  quotes: readonly string[];
};

const samples: readonly SampleRequest[] = [
  {
    title: "E-commerce website development",
    category: "IT & Technology",
    city: "Dubai",
    budget: "5000.00",
    description:
      "Build a responsive online storefront with a product catalogue.",
    quotes: ["4500.00", "4800.00", "5200.00"],
  },
  {
    title: "Corporate tax filing support",
    category: "Accounting & Finance",
    city: "Sharjah",
    budget: "2500.00",
    description: "Prepare business records and support the annual tax filing.",
    quotes: ["1900.00", "2300.00"],
  },
  {
    title: "Office renovation and fit-out",
    category: "Construction & Maintenance",
    city: "Abu Dhabi",
    budget: "15000.00",
    description: "Refresh a small office with flooring, painting and lighting.",
    quotes: ["14000.00", "15800.00"],
  },
  {
    title: "Brand identity and logo design",
    category: "Marketing & Design",
    city: "Ajman",
    budget: "3500.00",
    description: "Create a visual identity and brand guidelines.",
    quotes: ["2800.00", "3200.00", "3500.00", "3900.00"],
  },
  {
    title: "Business registration guidance",
    category: "Business Services",
    city: "Dubai",
    budget: "4200.00",
    description: "Review business registration requirements and timelines.",
    quotes: ["4000.00"],
  },
  {
    title: "Cloud migration consultation",
    category: "IT & Technology",
    city: "Ras Al Khaimah",
    budget: "8500.00",
    description: "Assess a small internal system for cloud migration.",
    quotes: [],
  },
  {
    title: "Social media campaign strategy",
    category: "Marketing & Design",
    city: "Fujairah",
    budget: "2700.00",
    description: "Develop a one-month campaign plan and content calendar.",
    quotes: ["2400.00", "2600.00"],
  },
  {
    title: "Commercial contract review",
    category: "Legal & Consulting",
    city: "Abu Dhabi",
    budget: "1800.00",
    description: "Review a sample commercial services agreement.",
    quotes: ["1500.00"],
  },
  {
    title: "Monthly bookkeeping support",
    category: "Accounting & Finance",
    city: "Al Ain",
    budget: "1200.00",
    description: "Provide monthly reconciliation and reporting.",
    quotes: [],
  },
  {
    title: "Office air conditioning service",
    category: "Construction & Maintenance",
    city: "Umm Al Quwain",
    budget: "950.00",
    description: "Inspect and service office air conditioning units.",
    quotes: ["800.00", "950.00"],
  },
  {
    title: "Customer support process audit",
    category: "Business Services",
    city: "Sharjah",
    budget: "3800.00",
    description: "Review support processes and suggest improvements.",
    quotes: ["3100.00"],
  },
  {
    title: "Product photography session",
    category: "Other",
    city: "Dubai",
    budget: "2200.00",
    description: "Photograph a sample product catalogue.",
    quotes: [],
  },
];

const seedId = (prefix: string, index: number) =>
  `${prefix}0000000-0000-4000-8000-${String(index).padStart(12, "0")}`;

const prisma = new PrismaClient();

async function seedDemoUser(
  tx: Prisma.TransactionClient,
  id: string,
  email: string,
  displayName: string,
) {
  const user = await tx.user.upsert({
    where: { id },
    create: { id, email, displayName, isDemo: true },
    update: {},
    select: { id: true, email: true, isDemo: true },
  });
  // Never attach sample records to a real account on a seed-ID collision.
  if (!user.isDemo || user.email !== email) {
    throw new Error("Sample profile ID conflicts with an existing account");
  }
  return user.id;
}

async function seed() {
  let quoteIndex = 0;
  await prisma.$transaction(async (tx) => {
    const ownerId = await seedDemoUser(
      tx,
      seedId("a", 1),
      "buyer@example.invalid",
      "Sample Buyer",
    );
    const providerIds: string[] = [];
    const maxProviders = Math.max(
      ...samples.map((sample) => sample.quotes.length),
    );
    for (let index = 1; index <= maxProviders; index++) {
      providerIds.push(
        await seedDemoUser(
          tx,
          seedId("b", index),
          `provider-${index}@example.invalid`,
          `Sample Provider ${index}`,
        ),
      );
    }
    for (const [index, sample] of samples.entries()) {
      const id = seedId("0", index + 1);
      const createdAt = new Date(Date.UTC(2026, 11, 1 + index, 9));
      const { quotes, ...request } = sample;
      await tx.request.upsert({
        where: { id },
        create: { id, ...request, createdAt, ownerId },
        update: {},
      });
      // Backfill only deterministic sample IDs that have not acquired an owner.
      await tx.request.updateMany({
        where: { id, ownerId: null },
        data: { ownerId },
      });
      for (const [providerIndex, amount] of quotes.entries()) {
        const quoteId = seedId("1", ++quoteIndex);
        const providerId = providerIds[providerIndex];
        if (!providerId) throw new Error("Missing sample provider");
        await tx.quote.upsert({
          where: { id: quoteId },
          create: {
            id: quoteId,
            requestId: id,
            providerName: `Sample Provider ${providerIndex + 1}`,
            providerId,
            amount,
            deliveryDays: 7 + providerIndex * 3,
            createdAt,
          },
          update: {},
        });
        await tx.quote.updateMany({
          where: { id: quoteId, requestId: id, providerId: null },
          data: { providerId },
        });
      }
    }
  });
  console.log(
    `Seeded ${samples.length} sample requests and ${quoteIndex} sample quotes.`,
  );
}

void seed()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Seed failed");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
