import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async recordVisit(path: string, ipAddress?: string, userAgent?: string) {
    return this.prisma.web_visits.create({
      data: {
        path,
        ip_address: ipAddress ?? null,
        user_agent: userAgent ?? null,
      },
    });
  }

  async countVisits(startDate?: Date, endDate?: Date): Promise<number> {
    return this.prisma.web_visits.count({
      where: {
        visited_at: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate }),
        },
      },
    });
  }
}
