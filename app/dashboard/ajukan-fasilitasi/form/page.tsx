"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { get, trim } from "lodash";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  FormActionBar,
  PrimaryButton,
  SecondaryLinkButton,
} from "@/app/dashboard/components/forms/actions";
import {
  DateInput,
  ErrorText,
  FieldLabel,
  FileInputField,
  HelperText,
  SelectField,
  TextInput,
} from "@/app/dashboard/components/forms/fields";
import { FormPageHeader } from "@/app/dashboard/components/forms/page-header";
import { FormStepper, type FormStep } from "@/app/dashboard/components/forms/stepper";
import { lembagaApi, fasilitasiApi, pengajuanApi } from "@/app/lib/api";
import { pdfUploadValidation, validateUploadFile } from "@/app/lib/file-validation";
import { setPendingSertifikatNikFile } from "@/app/lib/pengajuan-draft-store";
import type { Lembaga, PaketFasilitasi, Pengajuan } from "@/app/lib/types";

const FORM_STORAGE_KEY = "pengajuan_form_data";
const PROFILE_LOCKED_HELPER = "Data ini mengikuti profil lembaga. Ubah melalui halaman profil jika ada perubahan.";
const STATIC_PENTAS_PAKET_LIST: PaketFasilitasi[] = [
  {
    paket_id: "",
    jenis_fasilitasi_id: 1,
    nama_paket: "Pembinaan Sanggar",
    kuota: 0,
    nilai_bantuan: null,
    catatan: null,
  },
  {
    paket_id: "",
    jenis_fasilitasi_id: 1,
    nama_paket: "Pentas Seni",
    kuota: 0,
    nilai_bantuan: null,
    catatan: null,
  },
];

function toDateInput(value?: string | null) {
  return value ? (value.split("T")[0] ?? "") : "";
}

function buildRevisionDraft(p: Pengajuan): Record<string, unknown> {
  const isPentas = p.jenis_fasilitasi_id === 1;
  const selectedPaket = p.paket_fasilitasi?.nama_paket ?? p.jenis_kegiatan ?? "";

  return {
    revisionId: p.pengajuan_id,
    jenisId: p.jenis_fasilitasi_id,
    selectedPaket,
    selectedPaketId: p.paket_id ?? "",
    namaKegiatan: p.judul_kegiatan ?? "",
    tujuanKegiatan: p.tujuan_kegiatan ?? "",
    tanggalMulai: toDateInput(p.tanggal_mulai),
    tanggalSelesai: toDateInput(p.tanggal_selesai),
    alamatLengkap: isPentas ? p.lokasi_kegiatan ?? "" : p.alamat_pengiriman ?? "",
    provinsi: p.provinsi ?? "Daerah Istimewa Yogyakarta",
    kabupatenKota: p.kabupaten_kota ?? "",
    kecamatan: p.kecamatan ?? "",
    kelurahanDesa: p.kelurahan_desa ?? "",
    kodePos: p.kode_pos ?? "",
    namaPenerima: p.nama_penerima ?? "",
    email: "",
    nomorHp: "",
    namaBank: p.nama_bank ?? "",
    nomorRekening: p.nomor_rekening ?? "",
    namaPemegangRekening: p.nama_pemegang_rekening ?? "",
    totalDana: p.total_pengajuan_dana ? String(p.total_pengajuan_dana) : "",
    alamatLembaga: p.lembaga_budaya?.alamat ?? "",
    existingProposalFile: p.proposal_file ?? "",
  };
}

type StepOneFormValues = {
  namaLembaga: string;
  jenisKesenian: string;
  nik: string;
  nikTanggalTerbit: string;
  nikTanggalBerlakuSampai: string;
  selectedPaket: string;
};

const stepOneSchema = z
  .object({
    namaLembaga: z.string().trim().min(1, "Nama lembaga wajib diisi"),
    jenisKesenian: z.string().trim().min(1, "Jenis kesenian wajib dipilih"),
    nik: z.string().trim().min(1, "NIK wajib diisi").regex(/^\d+$/, "Format NIK harus berupa angka"),
    nikTanggalTerbit: z.string().min(1, "Tanggal terbit sertifikat wajib diisi"),
    nikTanggalBerlakuSampai: z.string().min(1, "Tanggal berlaku sertifikat wajib diisi"),
    selectedPaket: z.string().min(1, "Jenis paket fasilitasi wajib dipilih"),
  })
  .refine((data) => data.nikTanggalBerlakuSampai >= data.nikTanggalTerbit, {
    message: "Tanggal berlaku harus setelah tanggal terbit",
    path: ["nikTanggalBerlakuSampai"],
  });

const stepOneProgress: FormStep[] = [
  {
    number: "01",
    title: "Identitas Lembaga",
    subtitle: "Lengkapi informasi dasar lembaga",
    state: "current",
  },
  {
    number: "02",
    title: "Detail Kegiatan",
    subtitle: "Informasi kegiatan",
    state: "upcoming",
  },
  {
    number: "03",
    title: "Administrasi & Dokumen",
    subtitle: "Lengkapi data administratif",
    state: "upcoming",
  },
];

export default function AjukanFasilitasiFormPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jenisId = Number(searchParams.get("jenis") ?? "1");
  const revisionId = searchParams.get("revisi");

  const [lembaga, setLembaga] = useState<Lembaga | null>(null);
  const [paketList, setPaketList] = useState<PaketFasilitasi[]>([]);
  const [jenisKesenianOptions, setJenisKesenianOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sertifikatFile, setSertifikatFile] = useState<File | null>(null);
  const [sertifikatError, setSertifikatError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<StepOneFormValues>({
    resolver: zodResolver(stepOneSchema),
    defaultValues: {
      namaLembaga: "",
      jenisKesenian: "",
      nik: "",
      nikTanggalTerbit: "",
      nikTanggalBerlakuSampai: "",
      selectedPaket: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    async function load() {
      try {
        const [lem, paketFromApi, jenisLembaga] = await Promise.all([
          lembagaApi.getMe().catch(() => null),
          fasilitasiApi.getPaketByJenis(jenisId).catch(() => [] as PaketFasilitasi[]),
          fasilitasiApi.getJenisLembaga(),
        ]);
        const paket = jenisId === 1 && paketFromApi.length === 0 ? STATIC_PENTAS_PAKET_LIST : paketFromApi;

        const dynamicOptions = jenisLembaga
          .map((item) => trim(item.nama))
          .filter((name) => name.length > 0);

        const revisionDraft = revisionId ? buildRevisionDraft(await pengajuanApi.getDetail(revisionId)) : {};
        const draftRaw = localStorage.getItem(FORM_STORAGE_KEY);
        const draft = revisionId ? revisionDraft : draftRaw ? (JSON.parse(draftRaw) as Partial<StepOneFormValues>) : {};

        const nextValues: StepOneFormValues = {
          namaLembaga: String(get(draft, "namaLembaga", "")),
          jenisKesenian: String(get(draft, "jenisKesenian", "")),
          nik: String(get(draft, "nik", "")),
          nikTanggalTerbit: String(get(draft, "nikTanggalTerbit", "")),
          nikTanggalBerlakuSampai: String(get(draft, "nikTanggalBerlakuSampai", "")),
          selectedPaket: String(get(draft, "selectedPaket", "")),
        };

        if (lem) {
          setLembaga(lem);
          nextValues.namaLembaga = lem.nama_lembaga || nextValues.namaLembaga;
          nextValues.jenisKesenian = (lem.jenis_lembaga || lem.jenis_kesenian) || nextValues.jenisKesenian;
          if (nextValues.jenisKesenian && !dynamicOptions.includes(nextValues.jenisKesenian)) {
            dynamicOptions.push(nextValues.jenisKesenian);
          }
          if (lem.sertifikat_nik || lem.sertifikat_file) {
            nextValues.nik = lem.sertifikat_nik?.nomor_nik || lem.nik_lembaga || nextValues.nik;
            nextValues.nikTanggalTerbit = toDateInput(lem.sertifikat_nik?.tanggal_terbit) || nextValues.nikTanggalTerbit;
            nextValues.nikTanggalBerlakuSampai =
              toDateInput(lem.sertifikat_nik?.tanggal_berlaku_sampai) ||
              toDateInput(lem.masa_berlaku_sampai) ||
              nextValues.nikTanggalBerlakuSampai;
          }
        }

        reset(nextValues);
        setPaketList(paket);
        setJenisKesenianOptions(dynamicOptions);
        if (revisionId) {
          localStorage.setItem(
            FORM_STORAGE_KEY,
            JSON.stringify({
              ...revisionDraft,
              namaLembaga: nextValues.namaLembaga,
              jenisKesenian: nextValues.jenisKesenian,
              nik: nextValues.nik,
              nikTanggalTerbit: nextValues.nikTanggalTerbit,
              nikTanggalBerlakuSampai: nextValues.nikTanggalBerlakuSampai,
              lembagaId: lem?.lembaga_id,
              hasExistingSertifikat: Boolean(lem?.sertifikat_nik || lem?.sertifikat_file),
            }),
          );
        }
        setLoadError(null);
      } catch {
        setPaketList([]);
        setJenisKesenianOptions([]);
        setLoadError("Gagal memuat data master fasilitasi. Coba beberapa saat lagi.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [jenisId, reset, revisionId]);

  const saveStep = handleSubmit((values) => {
    const selectedPaket = paketList.find((paket) => paket.nama_paket === values.selectedPaket);
    const existingSertifikat = lembaga?.sertifikat_nik;
    const hasExistingSertifikat = Boolean(existingSertifikat || lembaga?.sertifikat_file);
    const existingNik = existingSertifikat?.nomor_nik || lembaga?.nik_lembaga || "";
    const existingTanggalTerbit = toDateInput(existingSertifikat?.tanggal_terbit);
    const existingTanggalBerlaku = toDateInput(existingSertifikat?.tanggal_berlaku_sampai) || toDateInput(lembaga?.masa_berlaku_sampai);

    if (!hasExistingSertifikat && !sertifikatFile) {
      setSertifikatError("Sertifikat NIK wajib diunggah");
      return;
    }

    if (hasExistingSertifikat && sertifikatFile) {
      setSertifikatError("Perubahan sertifikat NIK harus melalui admin dinas kebudayaan");
      return;
    }

    if (
      hasExistingSertifikat &&
      !sertifikatFile &&
      ((existingNik && trim(values.nik) !== existingNik) ||
        (existingTanggalTerbit && values.nikTanggalTerbit !== existingTanggalTerbit) ||
        (existingTanggalBerlaku && values.nikTanggalBerlakuSampai !== existingTanggalBerlaku))
    ) {
      setSertifikatError("Perubahan NIK dan masa berlaku sertifikat harus melalui admin dinas kebudayaan");
      return;
    }

    if (hasExistingSertifikat && sertifikatError) {
      setSertifikatError(null);
    }

    const saved = localStorage.getItem(FORM_STORAGE_KEY);
    const existing = saved ? JSON.parse(saved) : {};
    const formData = {
      ...existing,
      jenisId,
      namaLembaga: trim(values.namaLembaga),
      jenisKesenian: trim(values.jenisKesenian),
      nik: trim(values.nik),
      nikTanggalTerbit: values.nikTanggalTerbit,
      nikTanggalBerlakuSampai: values.nikTanggalBerlakuSampai,
      selectedPaket: values.selectedPaket,
      selectedPaketId: selectedPaket?.paket_id ?? get(existing, "selectedPaketId", ""),
      lembagaId: lembaga?.lembaga_id ?? existing.lembagaId,
      hasExistingSertifikat,
    };
    localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));

    setPendingSertifikatNikFile(sertifikatFile);

    if (sertifikatFile) {
      sessionStorage.setItem("sertifikat_file_name", sertifikatFile.name);
    } else {
      sessionStorage.removeItem("sertifikat_file_name");
    }

    const revisionQuery = revisionId ? `&revisi=${revisionId}` : "";
    router.push(`/dashboard/ajukan-fasilitasi/form/step-2?jenis=${jenisId}${revisionQuery}`);
  });

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-[#c23513] border-t-transparent" />
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto px-4 pb-10 pt-8 sm:px-6 lg:pt-[84px]">
      <div className="mx-auto w-full max-w-[920px]">
        <FormPageHeader
          title="Identitas Lembaga & Jenis Fasilitasi"
          description="Lengkapi informasi dasar lembaga budaya dan jenis fasilitasi yang diajukan."
        />

        <FormStepper steps={stepOneProgress} />

        {loadError ? (
          <div className="mt-4 rounded-lg border border-[rgba(194,53,19,0.2)] bg-[rgba(194,53,19,0.06)] px-4 py-3 text-[14px] text-[#a62c10]">
            {loadError}
          </div>
        ) : null}

        <form
          className="mt-6 rounded-[10px] bg-white px-5 pb-5 pt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void saveStep();
          }}
        >
          <div className="grid gap-x-[10px] gap-y-6 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor="namaLembaga">Nama Lembaga Budaya</FieldLabel>
              <Controller
                name="namaLembaga"
                control={control}
                render={({ field }) => (
                  <TextInput
                    id="namaLembaga"
                    name={field.name}
                    type="text"
                    placeholder="Masukan nama lembaga"
                    value={field.value}
                    disabled={Boolean(lembaga?.nama_lembaga)}
                    tooltip={lembaga?.nama_lembaga ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.namaLembaga}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSertifikatError(null);
                    }}
                  />
                )}
              />
              {errors.namaLembaga && <ErrorText>{String(errors.namaLembaga.message)}</ErrorText>}
            </div>
            <div>
              <FieldLabel htmlFor="jenisKesenian">Jenis Lembaga</FieldLabel>
              <Controller
                name="jenisKesenian"
                control={control}
                render={({ field }) => (
                  <SelectField
                    id="jenisKesenian"
                    name={field.name}
                    placeholder="Pilih jenis kesenian lembaga"
                    options={jenisKesenianOptions}
                    value={field.value}
                    disabled={Boolean(lembaga?.jenis_lembaga || lembaga?.jenis_kesenian)}
                    tooltip={lembaga?.jenis_lembaga || lembaga?.jenis_kesenian ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.jenisKesenian}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSertifikatError(null);
                    }}
                  />
                )}
              />
              {errors.jenisKesenian && <ErrorText>{String(errors.jenisKesenian.message)}</ErrorText>}
            </div>

            <div>
              <FieldLabel htmlFor="nik">Nomor Induk Kebudayaan(NIK)</FieldLabel>
              <Controller
                name="nik"
                control={control}
                render={({ field }) => (
                  <TextInput
                    id="nik"
                    name={field.name}
                    type="text"
                    placeholder="Masukan NIK"
                    value={field.value}
                    disabled={Boolean(lembaga?.sertifikat_nik?.nomor_nik || lembaga?.nik_lembaga)}
                    tooltip={lembaga?.sertifikat_nik?.nomor_nik || lembaga?.nik_lembaga ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.nik}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSertifikatError(null);
                    }}
                  />
                )}
              />
              {errors.nik ? <ErrorText>{String(errors.nik.message)}</ErrorText> : <HelperText>NIK yang diinput harus masih berlaku dan telah terdaftar</HelperText>}
            </div>
            <div>
              <FieldLabel htmlFor="sertifikatNik">Sertifikat NIK</FieldLabel>
              <FileInputField
                id="sertifikatNik"
                name="sertifikatNik"
                accept=".pdf,application/pdf"
                disabled={Boolean(lembaga?.sertifikat_nik || lembaga?.sertifikat_file)}
                tooltip={lembaga?.sertifikat_nik || lembaga?.sertifikat_file ? PROFILE_LOCKED_HELPER : undefined}
                isError={!!sertifikatError}
                onChange={(e) => {
                  const f = (e.target as HTMLInputElement).files?.[0] ?? null;
                  if (f) {
                    const validationMessage = validateUploadFile(f, {
                      ...pdfUploadValidation,
                      label: "Sertifikat NIK",
                    });
                    if (validationMessage) {
                      setSertifikatFile(null);
                      setSertifikatError(validationMessage);
                      e.currentTarget.value = "";
                      return;
                    }
                  }
                  setSertifikatFile(f);
                  setSertifikatError(null);
                }}
              />
              {sertifikatError ? <ErrorText>{sertifikatError}</ErrorText> : <HelperText>Format file PDF dengan ukuran maksimal 10mb</HelperText>}
            </div>

            <div>
              <FieldLabel htmlFor="nikTanggalTerbit">Tanggal Terbit Sertifikat NIK</FieldLabel>
              <Controller
                name="nikTanggalTerbit"
                control={control}
                render={({ field }) => (
                  <DateInput
                    id="nikTanggalTerbit"
                    name={field.name}
                    value={field.value}
                    disabled={Boolean(lembaga?.sertifikat_nik?.tanggal_terbit)}
                    tooltip={lembaga?.sertifikat_nik?.tanggal_terbit ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.nikTanggalTerbit}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSertifikatError(null);
                    }}
                  />
                )}
              />
              {errors.nikTanggalTerbit ? <ErrorText>{String(errors.nikTanggalTerbit.message)}</ErrorText> : <HelperText>Isi sesuai tanggal terbit pada sertifikat</HelperText>}
            </div>

            <div>
              <FieldLabel htmlFor="nikTanggalBerlakuSampai">Tanggal Berlaku Sertifikat NIK</FieldLabel>
              <Controller
                name="nikTanggalBerlakuSampai"
                control={control}
                render={({ field }) => (
                  <DateInput
                    id="nikTanggalBerlakuSampai"
                    name={field.name}
                    value={field.value}
                    disabled={Boolean(lembaga?.sertifikat_nik?.tanggal_berlaku_sampai || lembaga?.masa_berlaku_sampai)}
                    tooltip={lembaga?.sertifikat_nik?.tanggal_berlaku_sampai || lembaga?.masa_berlaku_sampai ? PROFILE_LOCKED_HELPER : undefined}
                    isError={!!errors.nikTanggalBerlakuSampai}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      setSertifikatError(null);
                    }}
                  />
                )}
              />
              {errors.nikTanggalBerlakuSampai ? <ErrorText>{String(errors.nikTanggalBerlakuSampai.message)}</ErrorText> : <HelperText>Isi sesuai masa berlaku pada sertifikat</HelperText>}
            </div>
          </div>

          <div className="mt-6">
            <FieldLabel htmlFor="jenisPaketFasilitasi">
              {jenisId === 1 ? "Jenis Paket Fasilitasi Pentas" : "Jenis Paket Fasilitasi Hibah"}
            </FieldLabel>
            <Controller
              name="selectedPaket"
              control={control}
              render={({ field }) => (
                <SelectField
                  id="jenisPaketFasilitasi"
                  name={field.name}
                  placeholder="Pilih jenis fasilitasi"
                  options={paketList.map((p) => p.nama_paket)}
                  value={field.value}
                  isError={!!errors.selectedPaket}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setSertifikatError(null);
                  }}
                />
              )}
            />
            {errors.selectedPaket && <ErrorText>{String(errors.selectedPaket.message)}</ErrorText>}
            <HelperText>
              Setiap lembaga budaya hanya dapat mengajukan satu paket fasilitasi dalam satu tahun
            </HelperText>
          </div>
        </form>

        <FormActionBar>
          <SecondaryLinkButton href="/dashboard/ajukan-fasilitasi">Kembali</SecondaryLinkButton>
          <PrimaryButton onClick={() => void saveStep()} disabled={Boolean(loadError) || paketList.length === 0 || jenisKesenianOptions.length === 0}>
            Simpan Dan Lanjutkan
          </PrimaryButton>
        </FormActionBar>
      </div>
    </section>
  );
}
