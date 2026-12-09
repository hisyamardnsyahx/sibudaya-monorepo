import type { Pengajuan } from "./types";

const INACTIVE_SUBMISSION_STATUSES = new Set(["DITOLAK", "SELESAI"]);

export function hasActiveSubmissionForJenis(
  submissions: Pick<Pengajuan, "jenis_fasilitasi_id" | "status">[],
  jenisFasilitasiId: number,
): boolean {
  return submissions.some(
    (submission) =>
      submission.jenis_fasilitasi_id === jenisFasilitasiId &&
      !INACTIVE_SUBMISSION_STATUSES.has(submission.status),
  );
}
