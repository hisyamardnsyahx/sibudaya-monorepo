import { expect, test } from "@playwright/test";
import { phoneNumberSchema } from "../app/lib/form-schemas";

test("phoneNumberSchema accepts digits only", () => {
  expect(phoneNumberSchema.safeParse("081234567890").success).toBe(true);
});

test("phoneNumberSchema rejects non-digit phone input", () => {
  expect(phoneNumberSchema.safeParse("08ab 12-34+56").success).toBe(false);
});
