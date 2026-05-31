import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

const VISITOR_ID_MAX_LENGTH = 128;

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async recordVisit(
    path: string,
    ipAddress?: string,
    userAgent?: string,
    visitorId?: string,
  ) {
    const normalizedVisitorId = this.getVisitorId(
      visitorId,
      ipAddress,
      userAgent,
    );
    const visitDate = this.toVisitDate();

    return this.prisma.web_visits.upsert({
      where: {
        visitor_id_visit_date: {
          visitor_id: normalizedVisitorId,
          visit_date: visitDate,
        },
      },
      create: {
        path,
        ip_address: ipAddress ?? null,
        user_agent: userAgent ?? null,
        visitor_id: normalizedVisitorId,
        visit_date: visitDate,
      },
      update: {
        path,
        ip_address: ipAddress ?? null,
        user_agent: userAgent ?? null,
      },
    });
  }

  async countVisits(startDate?: Date, endDate?: Date): Promise<number> {
    return this.prisma.web_visits.count({
      where: {
        visit_date: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate }),
        },
      },
    });
  }

  private getVisitorId(
    visitorId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): string {
    const trimmedVisitorId = visitorId?.trim();
    if (trimmedVisitorId) {
      return trimmedVisitorId.slice(0, VISITOR_ID_MAX_LENGTH);
    }

    const fallbackSource = `${ipAddress ?? 'unknown-ip'}|${userAgent ?? 'unknown-user-agent'}`;
    return `fallback-${createHash('sha256').update(fallbackSource).digest('hex')}`;
  }

  private toVisitDate(date = new Date()): Date {
    return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
  }
}
