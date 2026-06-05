"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { get } from "lodash";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  FormActionBar,
  PrimaryButton,
  SecondaryLinkButton,
} from "@/app/dashboard/components/forms/actions";
import {
  ErrorText,
  FieldLabel,
  FileInputField,
  HelperText,
  SearchableBankSelectField,
  TextAreaField,
  TextInput,
} from "@/app/dashboard/components/forms/fields";
import { FormPageHeader } from "@/app/dashboard/components/forms/page-header";
import { SamplePdfChip } from "@/app/dashboard/components/forms/sample-pdf-chip";
import {
  FormStepper,
  type FormStep,
} from "@/app/dashboard/components/forms/stepper";
import { pengajuanApi, lembagaApi, fasilitasiApi } from "@/app/lib/api";
import {
  pdfUploadValidation,
  validateUploadFile,
} from "@/app/lib/file-validation";
import {
  clearPendingPengajuanDraftFiles,
  getPendingSertifikatNikFile,
} from "@/app/lib/pengajuan-draft-store";
import { buildProtectedFileUrl } from "@/app/lib/file-url";
import { bankAccountNumberSchema, digitsOnly } from "@/app/lib/form-schemas";
import { useToast } from "@/app/lib/toast-context";
import type {
  CreatePengajuanPentasDto,
  CreatePengajuanHibahDto,
  Lembaga,
  PaketFasilitasi,
} from "@/app/lib/types";
import bankList from "@/list_banks.json";

const FORM_STORAGE_KEY = "pengajuan_form_data";
const SUBMIT_SUCCESS_NOTICE_KEY = "pengajuan_submit_notice";
const PROFILE_LOCKED_HELPER = "Data ini mengikuti profil lembaga. Ubah melalui halaman profil jika ada perubahan.";

const stepThreeBaseSchema = z.object({
  nomorHp: z
    .string()
    .trim(),
  email: z.string().trim(),
  namaBank: z.string().trim(),
  nomorRekening: z.string().trim(),
  namaPemegangRekening: z.string().trim(),
  totalDana: z.string(),
  alamatLembaga: z.string().trim(),
});

function createStepThreeSchema(jenisId: number) {
  return stepThreeBaseSchema.superRefine((data, ctx) => {
    if (jenisId !== 1) {
      return;
    }

    if (!data.nomorHp.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP wajib diisi" });
    } else if (!/^\d+$/.test(data.nomorHp.trim())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP hanya boleh berisi angka" });
    } else if (!/^08\d{8,13}$/.test(data.nomorHp.trim())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP harus diawali 08" });
    }

    if (!data.email.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["email"], message: "Email wajib diisi" });
    } else if (!z.string().email().safeParse(data.email.trim()).success) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["email"], message: "Format email tidak valid" });
    }

    if (!data.namaBank.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["namaBank"], message: "Nama bank wajib diisi" });
    }

    const bankAccountNumberResult = bankAccountNumberSchema.safeParse(data.nomorRekening);
    if (!bankAccountNumberResult.success) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorRekening"], message: bankAccountNumberResult.error.issues[0]?.message ?? "Nomor rekening tidak valid" });
    }

    if (!data.namaPemegangRekening.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["namaPemegangRekening"], message: "Nama pemegang rekening wajib diisi" });
    }

    if (!data.totalDana.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["totalDana"], message: "Total dana harus lebih dari 0" });
    } else if (Number(data.totalDana) <= 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["totalDana"], message: "Total dana harus lebih dari 0" });
    }

    if (!data.alamatLembaga.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["alamatLembaga"], message: "Alamat lembaga wajib diisi" });
    }
  });
}

const stepThreeProgress: FormStep[] = [
  {
    number: "01",
    title: "Detail Kegiatan",
    subtitle: "Informasi kegiatan",
    state: "completed",
  },
  {
    number: "02",
    title: "Administrasi & Dokumen",
    subtitle: "Lengkapi data administratif",
    state: "current",
  },
];

type StepThreeFormValues = {
  nomorHp: string;
  email: string;
  namaBank: string;
  nomorRekening: string;
  namaPemegangRekening: string;
  totalDana: string;
  alamatLembaga: string;
};

export default function AjukanFasilitasiFormStep3Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const jenisId = Number(searchParams.get("jenis") ?? "1");
  const revisionId = searchParams.get("revisi");
  const isRevisionMode = Boolean(revisionId);
  const stepThreeSchema = useMemo(() => createStepThreeSchema(jenisId), [jenisId]);

  const [proposalFile, setProposalFile] = useState<File | null>(null);
  const [pdfPreview, setPdfPreview] = useState<{
    url: string;
    title: string;
    fromObjectUrl: boolean;
  } | null>(null);
  const [templateProposalUrl, setTemplateProposalUrl] = useState<string | null>(null);
  const [paketList, setPaketList] = useState<PaketFasilitasi[]>([]);
  const [lembagaProfile, setLembagaProfile] = useState<Lembaga | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit: handleRHFSubmit,
    formState: { errors },
    reset,
  } = useForm<StepThreeFormValues>({
    resolver: zodResolver(stepThreeSchema),
    defaultValues: {
      nomorHp: "",
      email: "",
      namaBank: "",
      nomorRekening: "",
      namaPemegangRekening: "",
      totalDana: "",
      alamatLembaga: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const bankOptions = useMemo(
    () =>
      bankList.data
        .filter((bank) => bank.is_active)
        .map((bank) => ({
          id: bank.id,
          label: bank.label,
          bank_code: bank.bank_code,
        })),
    [],
  );

  function buildUploadUrl(path: string): string {
    return buildProtectedFileUrl(path);
  }

  function closePdfPreview() {
    if (pdfPreview?.fromObjectUrl) {
      URL.revokeObjectURL(pdfPreview.url);
    }
    setPdfPreview(null);
  }

  function openPdfPreview(url: string, title: string, fromObjectUrl = false) {
    if (pdfPreview?.fromObjectUrl) {
      URL.revokeObjectURL(pdfPreview.url);
    }

    setPdfPreview({
      url,
      title,
      fromObjectUrl,
    });
  }

  function validate(values: StepThreeFormValues) {
    if (jenisId === 1) {
      const parsed = stepThreeSchema.safeParse({
        nomorHp: values.nomorHp,
        email: values.email,
        namaBank: values.namaBank,
        nomorRekening: values.nomorRekening,
        namaPemegangRekening: values.namaPemegangRekening,
        totalDana: values.totalDana,
        alamatLembaga: values.alamatLembaga,
      });

      if (!parsed.success) {
        setSubmitError(parsed.error.issues[0]?.message ?? "Data administrasi belum valid");
        return false;
      }
    }

    if (!proposalFile && !isRevisionMode) {
      setSubmitError("File proposal wajib diunggah");
      return false;
    }

    const proposalError = proposalFile
      ? validateUploadFile(proposalFile, {
          ...pdfUploadValidation,
          label: "Proposal",
        })
      : null;

    if (proposalError) {
      setSubmitError(proposalError);
      return false;
    }

    return true;
  }

  useEffect(() => {
    let mounted = true;

    async function loadDefaults() {
      const saved = localStorage.getItem(FORM_STORAGE_KEY);
      const data = saved ? JSON.parse(saved) : {};
      const profile = await lembagaApi.getMe().catch(() => null);

      if (!mounted) return;

      setLembagaProfile(profile);
      reset({
        nomorHp: profile?.no_hp || String(get(data, "nomorHp", "")),
        email: profile?.email || String(get(data, "email", "")),
        namaBank: profile?.nama_bank || String(get(data, "namaBank", "")),
        nomorRekening: digitsOnly(profile?.nomor_rekening || String(get(data, "nomorRekening", ""))),
        namaPemegangRekening: profile?.nama_pemegang_rekening || String(get(data, "namaPemegangRekening", "")),
        totalDana: String(get(data, "totalDana", "")),
        alamatLembaga: profile?.alamat || String(get(data, "alamatLembaga", "")),
      });
    }

    void loadDefaults();

    return () => {
      mounted = false;
    };
  }, [reset]);

  useEffect(() => {
    let mounted = true;

    Promise.all([fasilitasiApi.getAll(), fasilitasiApi.getPaketByJenis(jenisId)])
      .then(([list, paket]) => {
        if (!mounted) return;
        const currentJenis = list.find((j) => j.jenis_fasilitasi_id === jenisId);
        setTemplateProposalUrl(currentJenis?.template_proposal_file ?? null);
        setPaketList(paket);
      })
      .catch(() => {
        if (!mounted) return;
        setTemplateProposalUrl(null);
        setPaketList([]);
      });

    return () => {
      mounted = false;
    };
  }, [jenisId]);

  useEffect(() => {
    return () => {
      if (pdfPreview?.fromObjectUrl) {
        URL.revokeObjectURL(pdfPreview.url);
      }
    };
  }, [pdfPreview]);

  const onSubmit = handleRHFSubmit(async (values) => {
    if (!validate(values)) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const saved = localStorage.getItem(FORM_STORAGE_KEY);
      const formData = saved ? JSON.parse(saved) : {};
      const selectedPaketId =
        String(get(formData, "selectedPaketId", "")) ||
        paketList.find((paket) => paket.nama_paket === get(formData, "selectedPaket", ""))?.paket_id ||
        "";
      const selectedPaketName =
        String(get(formData, "selectedPaket", "")) ||
        paketList.find((paket) => paket.paket_id === selectedPaketId)?.nama_paket ||
        "";
      const normalizedPhone = values.nomorHp.trim();

      const pendingSertifikatNikFile = getPendingSertifikatNikFile();
      const hasExistingSertifikat = Boolean(get(formData, "hasExistingSertifikat", false));
      if (pendingSertifikatNikFile && hasExistingSertifikat) {
        throw new Error("Perubahan sertifikat NIK harus melalui admin dinas kebudayaan.");
      }

      const existingLembaga = lembagaProfile ?? await lembagaApi.getMe();
      formData.lembagaId = existingLembaga.lembaga_id;

      if (pendingSertifikatNikFile) {
        await lembagaApi.uploadSertifikatNik(
          {
            nomor_nik: String(get(formData, "nik", "")).trim(),
            tanggal_terbit: String(get(formData, "nikTanggalTerbit", "")),
            tanggal_berlaku_sampai: String(
              get(formData, "nikTanggalBerlakuSampai", ""),
            ),
          },
          pendingSertifikatNikFile,
        );
      }

      localStorage.setItem(
        FORM_STORAGE_KEY,
        JSON.stringify({
          ...formData,
          nomorHp: jenisId === 1 ? values.nomorHp : get(formData, "nomorHp"),
          email: jenisId === 1 ? values.email : get(formData, "email"),
          namaBank: jenisId === 1 ? values.namaBank : get(formData, "namaBank"),
          nomorRekening: jenisId === 1 ? values.nomorRekening : get(formData, "nomorRekening"),
          namaPemegangRekening: jenisId === 1 ? values.namaPemegangRekening : get(formData, "namaPemegangRekening"),
          alamatLembaga: jenisId === 1 ? values.alamatLembaga : get(formData, "alamatLembaga"),
        }),
      );

      if (jenisId === 1) {
        // Pentas submission
        const dto: CreatePengajuanPentasDto = {
          jenis_kegiatan: formData.selectedPaket || formData.namaKegiatan || "",
          email: values.email.trim(),
          no_hp: normalizedPhone,
          paket_id: selectedPaketId,
          judul_kegiatan: formData.namaKegiatan || "",
          tujuan_kegiatan: formData.tujuanKegiatan || "",
          lokasi_kegiatan: formData.alamatLengkap || "",
          tanggal_mulai: formData.tanggalMulai || "",
          tanggal_selesai: formData.tanggalSelesai || "",
          total_pengajuan_dana: Number(String(values.totalDana || "").replace(/\D/g, "")) || 0,
          nama_bank: values.namaBank,
          nomor_rekening: values.nomorRekening,
          nama_pemegang_rekening: values.namaPemegangRekening,
          alamat_lembaga: values.alamatLembaga,
          provinsi: formData.provinsi || "",
          kabupaten_kota: formData.kabupatenKota || "",
          kecamatan: formData.kecamatan || "",
          kelurahan_desa: formData.kelurahanDesa || "",
          kode_pos: formData.kodePos || "",
        };
        if (revisionId) {
          await pengajuanApi.revisiPentas(revisionId, dto, proposalFile ?? undefined);
        } else {
          await pengajuanApi.submitPentas(dto, proposalFile!);
        }
      } else {
        const hibahJenisKegiatan = selectedPaketName.trim();
        const hibahNamaPenerima = String(get(formData, "namaPenerima", "")).trim();
        const hibahEmailPenerima = String(get(formData, "email", "")).trim();
        const hibahNomorHpPenerima = String(get(formData, "nomorHp", "")).trim();

        if (!hibahJenisKegiatan) {
          throw new Error("Jenis paket fasilitasi hibah wajib dipilih.");
        }
        if (!hibahNamaPenerima || !hibahEmailPenerima || !hibahNomorHpPenerima) {
          throw new Error("Data penerima hibah belum lengkap. Kembali ke langkah detail sarana.");
        }

        // Hibah submission
        const dto: CreatePengajuanHibahDto = {
          jenis_kegiatan: hibahJenisKegiatan,
          paket_id: selectedPaketId,
          nama_penerima: hibahNamaPenerima,
          email_penerima: hibahEmailPenerima,
          no_hp_penerima: hibahNomorHpPenerima,
          alamat_pengiriman: formData.alamatLengkap || "",
          provinsi: formData.provinsi || "",
          kabupaten_kota: formData.kabupatenKota || "",
          kecamatan: formData.kecamatan || "",
          kelurahan_desa: formData.kelurahanDesa || "",
          kode_pos: formData.kodePos || "",
          catatan: formData.tujuanKegiatan || "",
        };
        if (revisionId) {
          await pengajuanApi.revisiHibah(revisionId, dto, proposalFile ?? undefined);
        } else {
          await pengajuanApi.submitHibah(dto, proposalFile!);
        }
      }

      // Clear form data on success
      localStorage.removeItem(FORM_STORAGE_KEY);
      clearPendingPengajuanDraftFiles();
      sessionStorage.removeItem("sertifikat_file_name");
      sessionStorage.setItem(SUBMIT_SUCCESS_NOTICE_KEY, revisionId ? "Revisi pengajuan berhasil dikirim." : "Pengajuan berhasil dikirim.");
      router.push("/dashboard");
    } catch (err: unknown) {
      const apiError = err as {
        message?: string | string[];
        statusCode?: number;
      };
      const msg = Array.isArray(apiError?.message)
        ? apiError.message.join(", ")
        : (apiError?.message ?? "Gagal mengirim pengajuan. Silakan coba lagi.");
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <section className="h-full overflow-y-auto px-4 pb-10 pt-8 sm:px-6 lg:pt-21">
      <div className="mx-auto w-full max-w-230">
        <FormPageHeader
          title={
            jenisId === 1
              ? "Administrasi & Dokumen Pendukung"
              : "Dokumen Pendukung"
          }
          description={
            jenisId === 1
              ? "Lengkapi data administratif dan unggah dokumen pendukung pengajuan."
              : "Unggah dokumen pendukung untuk proses verifikasi pengajuan."
          }
        />

        <FormStepper steps={stepThreeProgress} />

        <form
          className="mt-6 rounded-[10px] bg-white px-7 pb-8 pt-11"
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          {jenisId === 1 && (
            <>
              <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="nomorHp">Nomor Hp.</FieldLabel>
                  <Controller
                    name="nomorHp"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="nomorHp"
                        name={field.name}
                        type="tel"
                        placeholder="Masukan nomor Hp."
                        value={field.value}
                        disabled={Boolean(lembagaProfile?.no_hp)}
                        tooltip={lembagaProfile?.no_hp ? PROFILE_LOCKED_HELPER : undefined}
                        isError={!!errors.nomorHp}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setSubmitError(null);
                        }}
                      />
                    )}
                  />
                  {errors.nomorHp && <ErrorText>{String(errors.nomorHp.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="email"
                        name={field.name}
                        type="email"
                        placeholder="Masukan email"
                        value={field.value}
                        disabled={Boolean(lembagaProfile?.email)}
                        tooltip={lembagaProfile?.email ? PROFILE_LOCKED_HELPER : undefined}
                        isError={!!errors.email}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setSubmitError(null);
                        }}
                      />
                    )}
                  />
                  {errors.email && <ErrorText>{String(errors.email.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="namaBank">Nama Bank</FieldLabel>
                  <Controller
                    name="namaBank"
                    control={control}
                    render={({ field }) => (
                      <SearchableBankSelectField
                        id="namaBank"
                        name={field.name}
                        banks={bankOptions}
                        value={field.value}
                        isError={!!errors.namaBank}
                        searchPlaceholder="Cari nama bank"
                        selectPlaceholder="Pilih bank"
                        disabled={Boolean(lembagaProfile?.nama_bank)}
                        tooltip={lembagaProfile?.nama_bank ? PROFILE_LOCKED_HELPER : undefined}
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSubmitError(null);
                        }}
                      />
                    )}
                  />
                  {errors.namaBank && <ErrorText>{String(errors.namaBank.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="nomorRekening">
                    Nomor Rekening
                  </FieldLabel>
                  <Controller
                    name="nomorRekening"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="nomorRekening"
                        name={field.name}
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="Masukan nomor rekening"
                        value={field.value}
                        disabled={Boolean(digitsOnly(lembagaProfile?.nomor_rekening ?? ""))}
                        tooltip={digitsOnly(lembagaProfile?.nomor_rekening ?? "") ? PROFILE_LOCKED_HELPER : undefined}
                        isError={!!errors.nomorRekening}
                        onChange={(e) => {
                          field.onChange(digitsOnly(e.target.value));
                          setSubmitError(null);
                        }}
                      />
                    )}
                  />
                  {errors.nomorRekening && <ErrorText>{String(errors.nomorRekening.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="namaPemegangRekening">
                    Nama Pemegang Rekening
                  </FieldLabel>
                  <Controller
                    name="namaPemegangRekening"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="namaPemegangRekening"
                        name={field.name}
                        type="text"
                        placeholder="Masukan nama pemegang rekening"
                        value={field.value}
                        disabled={Boolean(lembagaProfile?.nama_pemegang_rekening)}
                        tooltip={lembagaProfile?.nama_pemegang_rekening ? PROFILE_LOCKED_HELPER : undefined}
                        isError={!!errors.namaPemegangRekening}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setSubmitError(null);
                        }}
                      />
                    )}
                  />
                  {errors.namaPemegangRekening && <ErrorText>{String(errors.namaPemegangRekening.message)}</ErrorText>}
                </div>
              </div>

              <div className="mt-6">
                <FieldLabel htmlFor="totalDanaDiajukan">
                  Total Dana yang Diajukan
                </FieldLabel>
                <Controller
                  name="totalDana"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="totalDanaDiajukan"
                      name={field.name}
                      type="number"
                      placeholder="Rp. xx.xxx.xxx"
                      italicPlaceholder
                      value={field.value}
                      isError={!!errors.totalDana}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        setSubmitError(null);
                      }}
                    />
                  )}
                />
                {errors.totalDana && <ErrorText>{String(errors.totalDana.message)}</ErrorText>}
              </div>
            </>
          )}

          <div className="mt-6 grid gap-x-5 gap-y-6 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor="contohProposal">Contoh Proposal</FieldLabel>
              {templateProposalUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    openPdfPreview(
                      buildUploadUrl(templateProposalUrl),
                      templateProposalUrl.split("/").pop() ?? "Contoh Proposal.pdf",
                    );
                  }}
                  className="inline-flex cursor-pointer"
                >
                  <SamplePdfChip
                    filename={templateProposalUrl.split("/").pop() ?? "Contoh Proposal.pdf"}
                  />
                </button>
              ) : (
                <SamplePdfChip filename="Contoh Proposal.pdf" />
              )}
            </div>
            <div>
              <FieldLabel htmlFor="proposal">Proposal</FieldLabel>
              <FileInputField
                id="proposal"
                name="proposal"
                accept=".pdf,application/pdf"
                isError={submitError?.toLowerCase().includes("proposal")}
                onChange={(e) => {
                  closePdfPreview();
                  const f = (e.target as HTMLInputElement).files?.[0] ?? null;
                  if (f) {
                    const validationMessage = validateUploadFile(f, {
                      ...pdfUploadValidation,
                      label: "Proposal",
                    });
                    if (validationMessage) {
                      setProposalFile(null);
                      setSubmitError(validationMessage);
                      e.currentTarget.value = "";
                      return;
                    }
                  }
                  setProposalFile(f);
                  setSubmitError(null);
                }}
              />
              {proposalFile ? (
                <button
                  type="button"
                  onClick={() => {
                    openPdfPreview(
                      URL.createObjectURL(proposalFile),
                      proposalFile.name,
                      true,
                    );
                  }}
                  className="mt-2 inline-flex items-center rounded-lg border border-[rgba(194,53,19,0.35)] px-3 py-1.5 text-[13px] font-medium text-[#a42e12] hover:bg-[rgba(194,53,19,0.08)]"
                >
                  Review PDF
                </button>
              ) : null}
              {submitError?.toLowerCase().includes("proposal") ? (
                <ErrorText>{submitError}</ErrorText>
              ) : (
                <HelperText>
                  {isRevisionMode
                    ? "Biarkan kosong jika tidak mengganti proposal. Format file PDF dengan ukuran maksimal 10mb"
                    : "Format file PDF dengan ukuran maksimal 10mb"}
                </HelperText>
              )}
            </div>
          </div>

          {jenisId === 1 && (
            <div className="mt-6">
              <FieldLabel htmlFor="alamatLembaga">Alamat Lembaga</FieldLabel>
              <Controller
                name="alamatLembaga"
                control={control}
                render={({ field }) => (
                  <TextAreaField
                    id="alamatLembaga"
                    name={field.name}
                    placeholder="Masukan alamat lembaga"
                    className="h-17"
                    value={field.value}
                    disabled={Boolean(lembagaProfile?.alamat)}
                    tooltip={lembagaProfile?.alamat ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.alamatLembaga}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSubmitError(null);
                    }}
                  />
                )}
              />
              {errors.alamatLembaga && <ErrorText>{String(errors.alamatLembaga.message)}</ErrorText>}
            </div>
          )}
        </form>

        <FormActionBar>
          <SecondaryLinkButton
            href={`/dashboard/ajukan-fasilitasi/form/step-2?jenis=${jenisId}${revisionId ? `&revisi=${revisionId}` : ""}`}
          >
            Kembali
          </SecondaryLinkButton>
          <PrimaryButton onClick={() => void onSubmit()} disabled={submitting}>
            {submitting ? "Mengirim..." : isRevisionMode ? "Kirim Revisi" : "Kirim Pengajuan"}
          </PrimaryButton>
        </FormActionBar>
      </div>

      {pdfPreview ? (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-[rgba(16,23,40,0.56)] px-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Preview PDF"
        >
          <div className="w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-[0_20px_64px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between border-b border-[rgba(38,43,67,0.14)] px-5 py-3">
              <p className="line-clamp-1 text-[15px] font-medium text-[rgba(38,43,67,0.92)]">
                {pdfPreview.title}
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={pdfPreview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#c23513] px-3 py-1.5 text-[13px] font-medium text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.08)]"
                >
                  Open in new tab
                </a>
                <a
                  href={pdfPreview.url}
                  download={pdfPreview.title}
                  className="rounded-lg border border-[rgba(38,43,67,0.18)] px-3 py-1.5 text-[13px] font-medium text-[rgba(38,43,67,0.78)] transition-colors hover:bg-[rgba(38,43,67,0.04)]"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={closePdfPreview}
                  className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-[rgba(38,43,67,0.75)] hover:bg-[rgba(38,43,67,0.08)]"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="h-[75vh] w-full bg-[rgba(38,43,67,0.04)]">
              <iframe title={pdfPreview.title} src={pdfPreview.url} className="h-full w-full" />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
