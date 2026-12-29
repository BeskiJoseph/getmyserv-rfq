import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { MarketplaceStats } from "@rfq/shared";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class StatisticsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<MarketplaceStats> {
    const [totalRequests, totalQuotes, cities, categories] =
      await this.prisma.$transaction(
        [
          this.prisma.request.count(),
          this.prisma.quote.count(),
          this.prisma.request.groupBy({
            by: ["city"],
            orderBy: { city: "asc" },
          }),
          this.prisma.request.groupBy({
            by: ["category"],
            orderBy: { category: "asc" },
          }),
        ],
        { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
      );
    return {
      totalRequests,
      totalQuotes,
      cities: cities.length,
      categories: categories.length,
    };
  }
}
