import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AnalyticsService } from './analytics.service';
import { RecordVisitDto } from './dto/record-visit.dto';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * Endpoint publik (tanpa auth) yang dipanggil Frontend setiap kali
   * user berpindah halaman (page navigation). Backend menghitung satu
   * kunjungan unik per visitor_id per hari.
   *
   * Cara pakai di Frontend (Next.js):
   *   // hooks/usePageTracking.ts
   *   import { useEffect } from 'react';
   *   import { usePathname } from 'next/navigation';
   *
   *   export function usePageTracking() {
   *     const pathname = usePathname();
   *     useEffect(() => {
   *       fetch(`${process.env.NEXT_PUBLIC_API_URL}/analytics/visit`, {
   *         method: 'POST',
   *         headers: { 'Content-Type': 'application/json' },
   *         body: JSON.stringify({ path: pathname, visitor_id: visitorId }),
   *       }).catch(() => {}); // fire & forget, abaikan error
   *     }, [pathname]);
   *   }
   *
   *   // Lalu pakai di root layout:
   *   // export default function RootLayout() {
   *   //   usePageTracking();
   *   //   return ...
   *   // }
   */
  @Post('visit')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: '[PUBLIC] Catat kunjungan halaman',
    description:
      'Dipanggil oleh Frontend setiap kali user berpindah halaman. Tidak memerlukan autentikasi.',
  })
  async recordVisit(@Body() dto: RecordVisitDto, @Req() req: Request) {
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await this.analyticsService.recordVisit(
      dto.path ?? req.path,
      ipAddress,
      userAgent,
      dto.visitor_id,
    );
    // Return 204 No Content — Frontend tidak perlu menunggu response
  }
}
