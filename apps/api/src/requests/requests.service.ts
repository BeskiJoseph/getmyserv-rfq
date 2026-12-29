import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type {
  CreateRequest,
  ListRequestsQuery,
  RequestItem,
  RequestList,
} from "@rfq/shared";
import { PrismaService } from "../prisma/prisma.service";
import {
  buildRequestFilters,
  buildRequestOrder,
  requestSelection,
  toRequestItem,
} from "./requests.query";

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateRequest): Promise<RequestItem> {
    const row = await this.prisma.request.create({
      data: {
        title: input.title,
        category: input.category,
        city: input.city,
        budget: new Prisma.Decimal(input.budget),
        description: input.description ?? null,
      },
      select: requestSelection,
    });
    return toRequestItem(row);
  }

  async list(query: ListRequestsQuery): Promise<RequestList> {
    const where = buildRequestFilters(query);
    const [rows, total] = await this.prisma.$transaction(
      [
        this.prisma.request.findMany({
          where,
          select: requestSelection,
          orderBy: buildRequestOrder(query.sort),
          skip: (query.page - 1) * query.limit,
          take: query.limit,
        }),
        this.prisma.request.count({ where }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    return {
      data: rows.map(toRequestItem),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async findOne(id: string): Promise<RequestItem> {
    const row = await this.prisma.request.findUnique({
      where: { id },
      select: requestSelection,
    });
    if (!row) throw new NotFoundException("Request not found");
    return toRequestItem(row);
  }
}
