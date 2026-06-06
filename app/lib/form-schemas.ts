import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Email atau NIK lembaga wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const phoneNumberSchema = z
  .string()
  .trim()
  .min(1, "Nomor HP wajib diisi")
  .regex(/^\d+$/, "Nomor HP hanya boleh berisi angka")
  .regex(/^08\d{8,13}$/, "Nomor HP harus diawali 08");

export const bankAccountNumberSchema = z
  .string()
  .trim()
  .min(1, "Nomor rekening wajib diisi")
  .regex(/^\d+$/, "Nomor rekening hanya boleh berisi angka");

export const postalCodeSchema = z
  .string()
  .trim()
  .min(1, "Kode pos wajib diisi")
  .regex(/^\d{5}$/, "Format kode pos harus 5 digit angka");

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function phoneNumberInputValue(value: string): string {
  return digitsOnly(value).slice(0, 15);
}

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "Nama depan wajib diisi"),
    lastName: z.string().trim().min(1, "Nama belakang wajib diisi"),
    address: z.string().trim().min(1, "Alamat wajib diisi"),
    email: z
      .string()
      .trim()
      .min(1, "Email wajib diisi")
      .email("Format email tidak valid"),
    noTelp: phoneNumberSchema,
    password: z
      .string()
      .min(1, "Password wajib diisi")
      .min(8, "Password minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password dan konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

export const requestResetSchema = z.object({
  nik_lembaga: z
    .string()
    .trim()
    .min(1, "NIK lembaga wajib diisi"),
  email: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || z.string().email().safeParse(value).success, "Format email tidak valid"),
});

export const kepalaNikKtpSchema = z
  .string()
  .trim()
  .min(1, "NIK KTP wajib diisi.")
  .regex(/^\d{16}$/, "NIK KTP harus 16 digit angka.");

export const requestResetEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
});

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, "Password wajib diisi")
      .min(8, "Password minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type RequestResetFormValues = z.infer<typeof requestResetSchema>;
export type RequestResetEmailFormValues = z.infer<typeof requestResetEmailSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
