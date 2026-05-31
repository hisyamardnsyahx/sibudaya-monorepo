import * as assert from "node:assert/strict";
import { kepalaNikKtpSchema } from "../app/lib/form-schemas";

assert.equal(kepalaNikKtpSchema.safeParse("").error?.issues[0]?.message, "NIK KTP wajib diisi.");
assert.equal(kepalaNikKtpSchema.safeParse("1234567890123456").success, true);
assert.equal(kepalaNikKtpSchema.safeParse("12345678901234567").error?.issues[0]?.message, "NIK KTP maksimal 16 karakter.");
