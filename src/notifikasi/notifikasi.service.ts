import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotifikasiService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly senderEmailPattern = /Dari:\s*([^\s)]+@[^\s)]+)/gi;

  private withSenderContext(
    judul: string,
    pesan: string,
    namaPengirim: string | null,
  ) {
    if (!namaPengirim) {
      return { judul, pesan };
    }

    return {
      judul: `${judul} - Dari: ${namaPengirim}`,
      pesan: `${pesan} (Dari: ${namaPengirim})`,
    };
  }

  private async kirimKeRoles(
    roles: string[],
    judul: string,
    pesan: string,
    dariUserId?: string,
  ) {
    const namaPengirim = dariUserId
      ? await this.resolveUserDisplayName(dariUserId)
      : null;

    const formatted = this.withSenderContext(judul, pesan, namaPengirim);

    const targets = await this.prisma.users.findMany({
      where: { role: { in: roles } },
      select: { user_id: true },
    });

    if (targets.length === 0) return;

    await this.prisma.notifikasi.createMany({
      data: targets.map((user) => ({
        user_id: user.user_id,
        judul: formatted.judul,
        pesan: formatted.pesan,
      })),
    });
  }

  private async resolveUserDisplayName(userId: string): Promise<string | null> {
    const user = await this.prisma.users.findUnique({
      where: { user_id: userId },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        lembaga_budaya: {
          select: { nama_lembaga: true },
        },
      },
    });

    if (!user) return null;

    const lembagaName = user.lembaga_budaya?.nama_lembaga?.trim();
    if (lembagaName) return lembagaName;

    const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
    if (fullName) return fullName;
    return user.email;
  }

  private collectSenderEmails(
    notifications: { judul: string; pesan: string }[],
  ): string[] {
    const emails = new Set<string>();

    for (const item of notifications) {
      const text = `${item.judul} ${item.pesan}`;
      for (const match of text.matchAll(this.senderEmailPattern)) {
        emails.add(match[1].toLowerCase());
      }
    }

    return [...emails];
  }

  private async getSenderNameByEmail(emails: string[]) {
    if (emails.length === 0) return new Map<string, string>();

    const users = await this.prisma.users.findMany({
      where: { email: { in: emails } },
      select: {
        email: true,
        lembaga_budaya: {
          select: { nama_lembaga: true },
        },
      },
    });

    const senderNameByEmail = new Map<string, string>();

    for (const user of users) {
      const lembagaName = user.lembaga_budaya?.nama_lembaga?.trim();
      if (lembagaName) {
        senderNameByEmail.set(user.email.toLowerCase(), lembagaName);
      }
    }

    return senderNameByEmail;
  }

  private replaceStoredSenderEmail(
    text: string,
    senderNameByEmail: Map<string, string>,
  ) {
    return text.replace(this.senderEmailPattern, (match, email: string) => {
      const senderName = senderNameByEmail.get(email.toLowerCase());
      return senderName ? match.replace(email, senderName) : match;
    });
  }

  async kirim(userId: string, judul: string, pesan: string) {
    return this.prisma.notifikasi.create({
      data: { user_id: userId, judul, pesan },
    });
  }

  async kirimKeAdmin(judul: string, pesan: string, dariUserId?: string) {
    return this.kirimKeRoles(['ADMIN'], judul, pesan, dariUserId);
  }

  async kirimKeSuperAdmin(judul: string, pesan: string, dariUserId?: string) {
    return this.kirimKeRoles(['SUPER_ADMIN'], judul, pesan, dariUserId);
  }

  async kirimKeAdminDanSuperAdmin(
    judul: string,
    pesan: string,
    dariUserId?: string,
  ) {
    return this.kirimKeRoles(
      ['ADMIN', 'SUPER_ADMIN'],
      judul,
      pesan,
      dariUserId,
    );
  }

  async findByUser(userId: string) {
    const data = await this.prisma.notifikasi.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });

    if (data.length === 0) {
      return { message: 'Tidak ada notifikasi tersedia', data: [] };
    }

    const senderNameByEmail = await this.getSenderNameByEmail(
      this.collectSenderEmails(data),
    );

    return {
      total: data.length,
      data: data.map((item) => ({
        ...item,
        judul: this.replaceStoredSenderEmail(item.judul, senderNameByEmail),
        pesan: this.replaceStoredSenderEmail(item.pesan, senderNameByEmail),
      })),
    };
  }

  async bacaNotifikasi(notifikasiId: string, userId: string) {
    return this.prisma.notifikasi.updateMany({
      where: { notifikasi_id: notifikasiId, user_id: userId },
      data: { status_baca: true },
    });
  }

  async bacaSemua(userId: string) {
    return this.prisma.notifikasi.updateMany({
      where: { user_id: userId, status_baca: false },
      data: { status_baca: true },
    });
  }
}
