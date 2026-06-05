import { expect, test } from "@playwright/test";
import { phoneNumberSchema } from "../app/lib/form-schemas";

test("phoneNumberSchema accepts Indonesian mobile numbers starting with 08", () => {
  expect(phoneNumberSchema.safeParse("081234567890").success).toBe(true);
});

test("phoneNumberSchema rejects phone numbers that do not start with 08", () => {
  const result = phoneNumberSchema.safeParse("621234567890");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Nomor HP harus diawali 08");
});

test("phoneNumberSchema rejects non-digit phone input", () => {
  expect(phoneNumberSchema.safeParse("08ab 12-34+56").success).toBe(false);
});
