import { expect, test } from "@playwright/test";
import { bankAccountNumberSchema, digitsOnly, phoneNumberInputValue, phoneNumberSchema, postalCodeSchema } from "../app/lib/form-schemas";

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

test("phoneNumberInputValue keeps only digits for phone inputs", () => {
  expect(phoneNumberInputValue("08ab 12-34+56")).toBe("08123456");
});

test("phoneNumberInputValue limits phone inputs to 15 digits", () => {
  expect(phoneNumberInputValue("081234567890123456789")).toBe("081234567890123");
});

test("bankAccountNumberSchema accepts digit-only account numbers", () => {
  expect(bankAccountNumberSchema.safeParse("1234567890").success).toBe(true);
});

test("digitsOnly keeps only numeric characters for account number inputs", () => {
  expect(digitsOnly("1234 56-AB")).toBe("123456");
});

test("bankAccountNumberSchema rejects non-digit account numbers", () => {
  const result = bankAccountNumberSchema.safeParse("1234 56-AB");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Nomor rekening hanya boleh berisi angka");
});

test("bankAccountNumberSchema rejects empty account numbers", () => {
  const result = bankAccountNumberSchema.safeParse("");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Nomor rekening wajib diisi");
});

test("bankAccountNumberSchema rejects account numbers containing only whitespace", () => {
  const result = bankAccountNumberSchema.safeParse("   ");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Nomor rekening wajib diisi");
});

test("postalCodeSchema accepts exactly five digits", () => {
  expect(postalCodeSchema.safeParse("55123").success).toBe(true);
});

test("postalCodeSchema rejects empty postal codes", () => {
  const result = postalCodeSchema.safeParse("");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Kode pos wajib diisi");
});

test("postalCodeSchema rejects postal codes that are not five digits", () => {
  const result = postalCodeSchema.safeParse("5512");

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.message).toBe("Format kode pos harus 5 digit angka");
});
