import assert from "node:assert/strict";
import { formatDateWib, getFileDisplayName } from "../app/lib/profile-display";

assert.equal(formatDateWib("2026-05-31T17:30:00.000Z"), "1 Juni 2026 WIB");
assert.equal(formatDateWib("2026-06-01"), "1 Juni 2026 WIB");
assert.equal(formatDateWib(null), "-");
assert.equal(getFileDisplayName("uploads/sertifikat/62a9092b-95e0-4eb6-9a6d-ec5f50088b27.png", "Sertifikat NIK"), "Sertifikat NIK");
assert.equal(getFileDisplayName("/files/ktp/foto-ktp.png", "KTP Kepala Lembaga"), "KTP Kepala Lembaga");
