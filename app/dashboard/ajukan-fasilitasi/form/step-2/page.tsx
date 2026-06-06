"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { get, trim } from "lodash";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  FormActionBar,
  PrimaryButton,
  SecondaryLinkButton,
} from "@/app/dashboard/components/forms/actions";
import {
  DateInput,
  ErrorText,
  FieldLabel,
  HelperText,
  SelectField,
  TextInput,
} from "@/app/dashboard/components/forms/fields";
import { FormPageHeader } from "@/app/dashboard/components/forms/page-header";
import { FormStepper, type FormStep } from "@/app/dashboard/components/forms/stepper";
import { LIST_KABUPATEN, getKecamatanByKabupaten } from "../../../../lib/data-wilayah";
import { DIY_REGENCIES, displayDiyRegionValue } from "@/app/lib/diy-wilayah";
import { fasilitasiApi, lembagaApi } from "@/app/lib/api";
import { digitsOnly, postalCodeSchema } from "@/app/lib/form-schemas";
import type { Lembaga, PaketFasilitasi } from "@/app/lib/types";

const FORM_STORAGE_KEY = "pengajuan_form_data";
const PROFILE_LOCKED_HELPER = "Data ini mengikuti profil lembaga. Ubah melalui halaman profil jika ada perubahan.";
const STATIC_PENTAS_PACKAGE_OPTIONS = ["Pembinaan", "Pentas Seni"];

type StoredStepTwoFormData = Partial<{
  namaKegiatan: string;
  tujuanKegiatan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alamatLokasi: string;
  selectedPaket: string;
  selectedPaketId: string;
  namaPenerima: string;
  email: string;
  nomorHp: string;
  alamatLengkap: string;
  provinsi: string;
  kabupatenKota: string;
  kecamatan: string;
  kelurahanDesa: string;
  kodePos: string;
}>;

type StepTwoFormValues = {
  namaKegiatan: string;
  tujuanKegiatan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alamatLokasi: string;
  selectedPaket: string;
  selectedPaketId: string;
  namaPenerima: string;
  email: string;
  nomorHp: string;
  alamatLengkap: string;
  provinsi: string;
  kabupatenKota: string;
  kecamatan: string;
  kelurahanDesa: string;
  kodePos: string;
};

function getStoredStepTwoFormData(): StoredStepTwoFormData {
  if (typeof window === "undefined") return {};

  try {
    const saved = localStorage.getItem(FORM_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as StoredStepTwoFormData) : {};
  } catch {
    return {};
  }
}

const formString = z.string().catch("");

const stepTwoBaseSchema = z.object({
  namaKegiatan: formString,
  tujuanKegiatan: formString,
  tanggalMulai: formString,
  tanggalSelesai: formString,
  alamatLokasi: formString,
  selectedPaket: formString,
  selectedPaketId: formString,
  namaPenerima: formString,
  email: formString,
  nomorHp: formString,
  alamatLengkap: formString,
  provinsi: formString,
  kabupatenKota: formString,
  kecamatan: formString,
  kelurahanDesa: formString,
  kodePos: formString,
});

function createStepTwoSchema(jenisId: number) {
  return stepTwoBaseSchema.superRefine((data, ctx) => {
    const postalCodeResult = postalCodeSchema.safeParse(data.kodePos);

    if (jenisId === 1) {
      if (!data.selectedPaket.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["selectedPaket"], message: "Paket fasilitasi pentas wajib dipilih" });
      }
      if (!data.namaKegiatan.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["namaKegiatan"], message: "Nama kegiatan wajib diisi" });
      }
      if (!data.tujuanKegiatan.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["tujuanKegiatan"], message: "Tujuan kegiatan wajib diisi" });
      }
      if (!data.tanggalMulai) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["tanggalMulai"], message: "Tanggal mulai wajib diisi" });
      }
      if (!data.tanggalSelesai) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["tanggalSelesai"], message: "Tanggal selesai wajib diisi" });
      }
      if (data.tanggalMulai && data.tanggalSelesai && data.tanggalSelesai < data.tanggalMulai) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["tanggalSelesai"], message: "Tanggal selesai harus setelah tanggal mulai" });
      }
    } else {
      if (!data.selectedPaket.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["selectedPaket"], message: "Jenis paket fasilitasi hibah wajib dipilih" });
      }
      if (!data.namaPenerima.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["namaPenerima"], message: "Nama penerima wajib diisi" });
      }
      if (!data.email.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["email"], message: "Email penerima wajib diisi" });
      } else if (!z.string().email().safeParse(data.email.trim()).success) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["email"], message: "Format email penerima tidak valid" });
      }
      if (!data.nomorHp.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP penerima wajib diisi" });
      } else if (!/^\d+$/.test(data.nomorHp.trim())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP penerima hanya boleh berisi angka" });
      } else if (!/^08\d{8,13}$/.test(data.nomorHp.trim())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nomorHp"], message: "Nomor HP penerima harus diawali 08" });
      }
    }
    if (!data.alamatLengkap.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["alamatLengkap"], message: "Alamat lengkap wajib diisi" });
    }
    if (!data.provinsi.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["provinsi"], message: "Provinsi wajib diisi" });
    }
    if (!data.kabupatenKota.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kabupatenKota"], message: "Kabupaten/Kota wajib diisi" });
    }
    if (!data.kecamatan.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kecamatan"], message: "Kecamatan wajib diisi" });
    }
    if (!data.kelurahanDesa.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kelurahanDesa"], message: "Kelurahan/Desa wajib diisi" });
    }
    if (!postalCodeResult.success) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kodePos"], message: postalCodeResult.error.issues[0]?.message ?? "Kode pos tidak valid" });
    }
  });
}

const stepTwoProgress: FormStep[] = [
  {
    number: "01",
    title: "Detail Kegiatan",
    subtitle: "Informasi kegiatan",
    state: "current",
  },
  {
    number: "02",
    title: "Administrasi & Dokumen",
    subtitle: "Lengkapi data administratif",
    state: "upcoming",
  },
];

function normalizeRegionName(value: string) {
  return value.toLowerCase().replace(/^kabupaten\s+|^kota\s+/, "").trim();
}

function resolveKabupatenOption(value?: string | null) {
  const displayValue = displayDiyRegionValue("kabupaten_kota", value);
  const normalizedValue = normalizeRegionName(displayValue || value || "");
  return LIST_KABUPATEN.find((kabupaten) => normalizeRegionName(kabupaten) === normalizedValue) ?? displayValue ?? value ?? "";
}

function resolveKecamatanOption(value: string | null | undefined, kabupaten: string) {
  const displayValue = displayDiyRegionValue("kecamatan", value);
  const normalizedValue = normalizeRegionName(displayValue || value || "");
  return getKecamatanByKabupaten(kabupaten).find((kecamatan) => normalizeRegionName(kecamatan) === normalizedValue) ?? displayValue ?? value ?? "";
}

function resolveKelurahanOption(value: string | null | undefined, kabupaten: string, kecamatan: string) {
  const displayValue = displayDiyRegionValue("kelurahan_desa", value);
  const normalizedValue = normalizeRegionName(displayValue || value || "");
  return getKelurahanByKabupatenKecamatan(kabupaten, kecamatan).find((kelurahan) => normalizeRegionName(kelurahan) === normalizedValue) ?? displayValue ?? value ?? "";
}

function getKelurahanByKabupatenKecamatan(kabupaten: string, kecamatan: string): string[] {
  const normalizedKabupaten = normalizeRegionName(kabupaten);
  const normalizedKecamatan = normalizeRegionName(kecamatan);
  const regency = DIY_REGENCIES.find((item) => normalizeRegionName(item.nama ?? item.id) === normalizedKabupaten);
  const district = regency?.districts.find((item) => normalizeRegionName(item.nama ?? item.id) === normalizedKecamatan);

  return district?.villages.map((item) => item.nama ?? item.name ?? item.id) ?? [];
}

function LockedTooltip({ active, children }: { active: boolean; children: ReactNode }) {
  if (!active) return <>{children}</>;

  return (
    <div className="group relative" title={PROFILE_LOCKED_HELPER}>
      {children}
      <div className="pointer-events-none absolute left-3 top-[calc(100%+8px)] z-30 hidden max-w-[300px] rounded-lg bg-[rgba(38,43,67,0.94)] px-3 py-2 text-[12px] leading-5 text-white shadow-[0_8px_24px_rgba(38,43,67,0.18)] group-hover:block group-focus-within:block">
        {PROFILE_LOCKED_HELPER}
      </div>
    </div>
  );
}

export default function AjukanFasilitasiFormStep2Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jenisId = Number(searchParams.get("jenis") ?? "1");
  const revisionId = searchParams.get("revisi");
  const [initialFormData] = useState<StoredStepTwoFormData>(getStoredStepTwoFormData);
  const [paketList, setPaketList] = useState<PaketFasilitasi[]>([]);
  const [lembagaProfile, setLembagaProfile] = useState<Lembaga | null>(null);

  const stepTwoSchema = useMemo(() => createStepTwoSchema(jenisId), [jenisId]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StepTwoFormValues>({
    resolver: zodResolver(stepTwoSchema),
    defaultValues: {
      namaKegiatan: initialFormData.namaKegiatan ?? "",
      tujuanKegiatan: initialFormData.tujuanKegiatan ?? "",
      tanggalMulai: initialFormData.tanggalMulai ?? "",
      tanggalSelesai: initialFormData.tanggalSelesai ?? "",
      alamatLokasi: initialFormData.alamatLokasi ?? "",
      selectedPaket:
        jenisId === 1
          ? STATIC_PENTAS_PACKAGE_OPTIONS.includes(initialFormData.selectedPaket ?? "")
            ? initialFormData.selectedPaket ?? ""
            : ""
          : initialFormData.selectedPaket ?? "",
      selectedPaketId: initialFormData.selectedPaketId ?? "",
      namaPenerima: initialFormData.namaPenerima ?? "",
      email: initialFormData.email ?? "",
      nomorHp: initialFormData.nomorHp ?? "",
      alamatLengkap: initialFormData.alamatLengkap ?? "",
      provinsi: initialFormData.provinsi ?? "Daerah Istimewa Yogyakarta",
      kabupatenKota: initialFormData.kabupatenKota ?? "",
      kecamatan: initialFormData.kecamatan ?? "",
      kelurahanDesa: initialFormData.kelurahanDesa ?? "",
      kodePos: initialFormData.kodePos ?? "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const selectedKabupatenKota = useWatch({ control, name: "kabupatenKota" });
  const selectedKecamatan = useWatch({ control, name: "kecamatan" });
  const lockHibahAlamat = jenisId !== 1;

  useEffect(() => {
    if (jenisId === 1) return;

    let mounted = true;

    lembagaApi.getMe().then((profile) => {
      if (!mounted) return;

      setLembagaProfile(profile);

      if (profile.alamat) setValue("alamatLengkap", profile.alamat);
      if (profile.provinsi) setValue("provinsi", displayDiyRegionValue("provinsi", profile.provinsi) || profile.provinsi);
      const kabupatenKota = resolveKabupatenOption(profile.kabupaten_kota);
      const kecamatan = resolveKecamatanOption(profile.kecamatan, kabupatenKota);
      const kelurahanDesa = resolveKelurahanOption(profile.kelurahan_desa, kabupatenKota, kecamatan);

      if (kabupatenKota) setValue("kabupatenKota", kabupatenKota);
      if (kecamatan) setValue("kecamatan", kecamatan);
      if (kelurahanDesa) setValue("kelurahanDesa", kelurahanDesa);
      if (profile.kode_pos) setValue("kodePos", profile.kode_pos);
    }).catch(() => {
      if (mounted) setLembagaProfile(null);
    });

    return () => {
      mounted = false;
    };
  }, [jenisId, setValue]);

  useEffect(() => {
    if (jenisId === 1) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPaketList([]);
      return;
    }

    let mounted = true;
    fasilitasiApi
      .getPaketByJenis(jenisId)
      .then((data) => {
        if (mounted) setPaketList(data);
      })
      .catch(() => {
        if (mounted) setPaketList([]);
      });

    return () => {
      mounted = false;
    };
  }, [jenisId]);

  const saveStep = handleSubmit((values) => {
    const existing = getStoredStepTwoFormData();
    const selectedPaket = paketList.find((paket) => paket.nama_paket === values.selectedPaket);
    const formData = {
      ...existing,
      ...(jenisId === 1
        ? {
            selectedPaket: trim(values.selectedPaket),
            selectedPaketId: "",
            namaKegiatan: trim(values.namaKegiatan),
            tujuanKegiatan: trim(values.tujuanKegiatan),
            tanggalMulai: values.tanggalMulai,
            tanggalSelesai: values.tanggalSelesai,
            alamatLokasi: trim(values.alamatLokasi),
          }
        : {
            selectedPaket: trim(values.selectedPaket),
            selectedPaketId: selectedPaket?.paket_id ?? values.selectedPaketId ?? get(existing, "selectedPaketId", ""),
            namaPenerima: trim(values.namaPenerima),
            email: trim(values.email),
            nomorHp: trim(values.nomorHp),
          }),
      alamatLengkap: trim(values.alamatLengkap),
      provinsi: trim(values.provinsi),
      kabupatenKota: trim(values.kabupatenKota),
      kecamatan: trim(values.kecamatan),
      kelurahanDesa: trim(values.kelurahanDesa),
      kodePos: trim(values.kodePos),
    };
    localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
    const revisionQuery = revisionId ? `&revisi=${revisionId}` : "";
    router.push(`/dashboard/ajukan-fasilitasi/form/step-3?jenis=${jenisId}${revisionQuery}`);
  });

  return (
    <section className="h-full overflow-y-auto px-4 pb-10 pt-8 sm:px-6 lg:pt-21">
      <div className="mx-auto w-full max-w-230">
        <FormPageHeader
          title={jenisId === 1 ? "Detail Kegiatan Pentas" : "Detail Sarana"}
          description={
            jenisId === 1
              ? "Informasi mengenai kegiatan yang akan dilaksanakan."
              : "Lengkapi data penerima dan alamat pengiriman kebutuhan sarana."
          }
        />

        <FormStepper steps={stepTwoProgress} />

        <form
          className="mt-6 rounded-[10px] bg-white px-5 pb-5 pt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void saveStep();
          }}
        >
          {jenisId === 1 && (
            <>
              <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="paketFasilitasiPentas">Paket Fasilitasi</FieldLabel>
                  <Controller
                    name="selectedPaket"
                    control={control}
                    render={({ field }) => (
                      <SelectField
                        id="paketFasilitasiPentas"
                        name={field.name}
                        placeholder="Pilih paket fasilitasi pentas"
                        options={STATIC_PENTAS_PACKAGE_OPTIONS}
                        value={field.value}
                        isError={!!errors.selectedPaket}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setValue("selectedPaketId", "");
                        }}
                      />
                    )}
                  />
                  {errors.selectedPaket ? (
                    <ErrorText>{String(errors.selectedPaket.message)}</ErrorText>
                  ) : (
                    <HelperText>Pilih pembinaan atau pentas seni sesuai kebutuhan pengajuan</HelperText>
                  )}
                </div>
                <div>
                  <FieldLabel htmlFor="namaKegiatan">Nama Kegiatan</FieldLabel>
                  <Controller
                    name="namaKegiatan"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="namaKegiatan"
                        name={field.name}
                        type="text"
                        placeholder="Masukan judul kegiatan"
                        value={field.value}
                        isError={!!errors.namaKegiatan}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    )}
                  />
                  {errors.namaKegiatan && <ErrorText>{String(errors.namaKegiatan.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="tujuanKegiatan">Tujuan Kegiatan</FieldLabel>
                  <Controller
                    name="tujuanKegiatan"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="tujuanKegiatan"
                        name={field.name}
                        type="text"
                        placeholder="Masukan tujuan kegiatan"
                        value={field.value}
                        isError={!!errors.tujuanKegiatan}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    )}
                  />
                  {errors.tujuanKegiatan && <ErrorText>{String(errors.tujuanKegiatan.message)}</ErrorText>}
                </div>
                <div>
                  <FieldLabel htmlFor="tanggalMulai">Tanggal Mulai</FieldLabel>
                  <Controller
                    name="tanggalMulai"
                    control={control}
                    render={({ field }) => (
                      <DateInput
                        id="tanggalMulai"
                        name={field.name}
                        value={field.value}
                        isError={!!errors.tanggalMulai}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    )}
                  />
                  {errors.tanggalMulai ? (
                    <ErrorText>{String(errors.tanggalMulai.message)}</ErrorText>
                  ) : (
                    <HelperText>Tanggal pelaksanaan harus sesuai dengan proposal</HelperText>
                  )}
                </div>
                <div>
                  <FieldLabel htmlFor="tanggalSelesai">Tanggal Selesai</FieldLabel>
                  <Controller
                    name="tanggalSelesai"
                    control={control}
                    render={({ field }) => (
                      <DateInput
                        id="tanggalSelesai"
                        name={field.name}
                        value={field.value}
                        isError={!!errors.tanggalSelesai}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    )}
                  />
                  {errors.tanggalSelesai && <ErrorText>{String(errors.tanggalSelesai.message)}</ErrorText>}
                </div>
              </div>
            </>
          )}

          {jenisId !== 1 && (
            <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="jenisPaketFasilitasi">Jenis Paket Fasilitasi Hibah</FieldLabel>
                <Controller
                  name="selectedPaket"
                  control={control}
                  render={({ field }) => (
                    <SelectField
                      id="jenisPaketFasilitasi"
                      name={field.name}
                      placeholder="Pilih jenis fasilitasi hibah"
                      options={paketList.map((p) => p.nama_paket)}
                      value={field.value}
                      isError={!!errors.selectedPaket}
                      onChange={(e) => {
                        const paket = paketList.find((item) => item.nama_paket === e.target.value);
                        field.onChange(e.target.value);
                        setValue("selectedPaketId", paket?.paket_id ?? "");
                      }}
                    />
                  )}
                />
                {errors.selectedPaket ? (
                  <ErrorText>{String(errors.selectedPaket.message)}</ErrorText>
                ) : (
                  <HelperText>Pilih paket sarana yang diajukan</HelperText>
                )}
              </div>
              <div>
                <FieldLabel htmlFor="namaPenerima">Nama Penerima</FieldLabel>
                <Controller
                  name="namaPenerima"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="namaPenerima"
                      name={field.name}
                      type="text"
                      placeholder="Masukan nama penerima"
                      value={field.value}
                      isError={!!errors.namaPenerima}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.namaPenerima && <ErrorText>{String(errors.namaPenerima.message)}</ErrorText>}
              </div>
              <div>
                <FieldLabel htmlFor="email">Email Penerima</FieldLabel>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="email"
                      name={field.name}
                      type="email"
                      placeholder="Masukan email penerima"
                      value={field.value}
                      isError={!!errors.email}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.email && <ErrorText>{String(errors.email.message)}</ErrorText>}
              </div>
              <div>
                <FieldLabel htmlFor="nomorHp">Nomor HP Penerima</FieldLabel>
                <Controller
                  name="nomorHp"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="nomorHp"
                      name={field.name}
                      type="tel"
                      placeholder="Masukan nomor HP penerima"
                      value={field.value}
                      isError={!!errors.nomorHp}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.nomorHp && <ErrorText>{String(errors.nomorHp.message)}</ErrorText>}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-[rgba(38,43,67,0.1)] pt-6">
            <h3 className="mb-4 text-[16px] font-semibold text-[#262b43]">
              {jenisId === 1 ? "Lokasi Kegiatan" : "Alamat Pengiriman"}
            </h3>
            <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="alamatLengkap">Alamat Lengkap</FieldLabel>
                <Controller
                  name="alamatLengkap"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="alamatLengkap"
                      name={field.name}
                      placeholder="Contoh: Jl. Malioboro No. 10, RT 02 RW 05"
                      value={field.value}
                      disabled={lockHibahAlamat && Boolean(lembagaProfile?.alamat)}
                      tooltip={lockHibahAlamat && lembagaProfile?.alamat ? PROFILE_LOCKED_HELPER : undefined}
                      isError={!!errors.alamatLengkap}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.alamatLengkap && <ErrorText>{String(errors.alamatLengkap.message)}</ErrorText>}
              </div>
              <div>
                <FieldLabel htmlFor="provinsi">Provinsi</FieldLabel>
                <Controller
                  name="provinsi"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="provinsi"
                      name={field.name}
                      type="text"
                      disabled={lockHibahAlamat || true}
                      tooltip={lockHibahAlamat && lembagaProfile?.provinsi ? PROFILE_LOCKED_HELPER : undefined}
                      placeholder="Daerah Istimewa Yogyakarta"
                      value={field.value}
                      isError={!!errors.provinsi}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.provinsi && <ErrorText>{String(errors.provinsi.message)}</ErrorText>}
              </div>
              
              <div>
                <FieldLabel htmlFor="kabupatenKota">Kabupaten / Kota</FieldLabel>
                <Controller
                  name="kabupatenKota"
                  control={control}
                  render={({ field }) => (
                    <LockedTooltip active={lockHibahAlamat && Boolean(lembagaProfile?.kabupaten_kota)}>
                    <div className="relative">
                      <select
                        id="kabupatenKota"
                        name={field.name}
                        value={field.value}
                        disabled={lockHibahAlamat && Boolean(lembagaProfile?.kabupaten_kota)}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setValue("kecamatan", "");
                          setValue("kelurahanDesa", "");
                        }}
                        className={`h-11 w-full appearance-none rounded-[10px] border ${errors.kabupatenKota ? "border-red-500" : "border-[rgba(38,43,67,0.22)]"} bg-white px-4 text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513] disabled:cursor-not-allowed disabled:bg-[rgba(38,43,67,0.04)] disabled:text-[rgba(38,43,67,0.58)]`}
                      >
                        <option value="" disabled>Pilih Kabupaten/Kota</option>
                        {LIST_KABUPATEN.map((kab: string) => (
                          <option key={kab} value={kab}>{kab}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(38,43,67,0.55)]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 8L14 12L10 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90"/>
                        </svg>
                      </div>
                    </div>
                    </LockedTooltip>
                  )}
                />
                {errors.kabupatenKota && <ErrorText>{String(errors.kabupatenKota.message)}</ErrorText>}
              </div>

              <div>
                <FieldLabel htmlFor="kecamatan">Kecamatan</FieldLabel>
                <Controller
                  name="kecamatan"
                  control={control}
                  render={({ field }) => {
                    const selectedKab = selectedKabupatenKota;
                    const kecamatanList = selectedKab ? getKecamatanByKabupaten(selectedKab) : [];
                    return (
                      <LockedTooltip active={lockHibahAlamat && Boolean(lembagaProfile?.kecamatan)}>
                      <div className="relative">
                        <select
                          id="kecamatan"
                          name={field.name}
                          value={field.value}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            setValue("kelurahanDesa", "");
                          }}
                          disabled={!selectedKab || (lockHibahAlamat && Boolean(lembagaProfile?.kecamatan))}
                          className={`h-11 w-full appearance-none rounded-[10px] border ${errors.kecamatan ? "border-red-500" : "border-[rgba(38,43,67,0.22)]"} ${!selectedKab ? "bg-gray-50 cursor-not-allowed" : "bg-white"} px-4 text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513] disabled:cursor-not-allowed disabled:bg-[rgba(38,43,67,0.04)] disabled:text-[rgba(38,43,67,0.58)]`}
                        >
                          <option value="" disabled>Pilih Kecamatan</option>
                          {kecamatanList.map((kec: string) => (
                            <option key={kec} value={kec}>{kec}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(38,43,67,0.55)]">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M10 8L14 12L10 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90"/>
                          </svg>
                        </div>
                      </div>
                      </LockedTooltip>
                    );
                  }}
                />
                {errors.kecamatan && <ErrorText>{String(errors.kecamatan.message)}</ErrorText>}
              </div>

              <div>
                <FieldLabel htmlFor="kelurahanDesa">Kelurahan / Desa</FieldLabel>
                <Controller
                  name="kelurahanDesa"
                  control={control}
                  render={({ field }) => {
                    const selectedKab = selectedKabupatenKota;
                    const selectedKec = selectedKecamatan;
                    const kelurahanList =
                      selectedKab && selectedKec ? getKelurahanByKabupatenKecamatan(selectedKab, selectedKec) : [];

                    return (
                      <LockedTooltip active={lockHibahAlamat && Boolean(lembagaProfile?.kelurahan_desa)}>
                      <div className="relative">
                        <select
                          id="kelurahanDesa"
                          name={field.name}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          disabled={!selectedKec || (lockHibahAlamat && Boolean(lembagaProfile?.kelurahan_desa))}
                          className={`h-11 w-full appearance-none rounded-[10px] border ${errors.kelurahanDesa ? "border-red-500" : "border-[rgba(38,43,67,0.22)]"} ${!selectedKec ? "bg-gray-50 cursor-not-allowed" : "bg-white"} px-4 text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513] disabled:cursor-not-allowed disabled:bg-[rgba(38,43,67,0.04)] disabled:text-[rgba(38,43,67,0.58)]`}
                        >
                          <option value="" disabled>Pilih Kelurahan/Desa</option>
                          {kelurahanList.map((kelurahan: string) => (
                            <option key={kelurahan} value={kelurahan}>{kelurahan}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(38,43,67,0.55)]">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M10 8L14 12L10 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90"/>
                          </svg>
                        </div>
                      </div>
                      </LockedTooltip>
                    );
                  }}
                />
                {errors.kelurahanDesa && <ErrorText>{String(errors.kelurahanDesa.message)}</ErrorText>}
              </div>

              <div>
                <FieldLabel htmlFor="kodePos">Kode Pos</FieldLabel>
                <Controller
                  name="kodePos"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      id="kodePos"
                      name={field.name}
                      type="text"
                      inputMode="numeric"
                      pattern="\d{5}"
                      maxLength={5}
                      placeholder="Masukan kode pos"
                      value={field.value}
                      disabled={lockHibahAlamat && Boolean(lembagaProfile?.kode_pos)}
                      tooltip={lockHibahAlamat && lembagaProfile?.kode_pos ? PROFILE_LOCKED_HELPER : undefined}
                      isError={!!errors.kodePos}
                      onChange={(e) => field.onChange(digitsOnly(e.target.value).slice(0, 5))}
                    />
                  )}
                />
                {errors.kodePos && <ErrorText>{String(errors.kodePos.message)}</ErrorText>}
              </div>
            </div>
          </div>
        </form>

        <FormActionBar>
          <SecondaryLinkButton href={`/dashboard/ajukan-fasilitasi/form?jenis=${jenisId}${revisionId ? `&revisi=${revisionId}` : ""}`}>
            Kembali
          </SecondaryLinkButton>
          <PrimaryButton onClick={() => void saveStep()}>
            Simpan Dan Lanjutkan
          </PrimaryButton>
        </FormActionBar>
      </div>
    </section>
  );
}
