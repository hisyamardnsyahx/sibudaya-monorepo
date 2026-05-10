"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { trim } from "lodash";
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
  HelperText,
  TextAreaField,
  TextInput,
} from "@/app/dashboard/components/forms/fields";
import { FormPageHeader } from "@/app/dashboard/components/forms/page-header";
import { FormStepper, type FormStep } from "@/app/dashboard/components/forms/stepper";
import { LIST_KABUPATEN, getKecamatanByKabupaten } from "../../../../lib/data-wilayah";

const FORM_STORAGE_KEY = "pengajuan_form_data";

type StoredStepTwoFormData = Partial<{
  namaKegiatan: string;
  tujuanKegiatan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alamatLokasi: string;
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

const stepTwoBaseSchema = z.object({
  namaKegiatan: z.string(),
  tujuanKegiatan: z.string(),
  tanggalMulai: z.string(),
  tanggalSelesai: z.string(),
  alamatLokasi: z.string(),
  namaPenerima: z.string(),
  email: z.string(),
  nomorHp: z.string(),
  alamatLengkap: z.string(),
  provinsi: z.string(),
  kabupatenKota: z.string(),
  kecamatan: z.string(),
  kelurahanDesa: z.string(),
  kodePos: z.string(),
});

function createStepTwoSchema(jenisId: number) {
  return stepTwoBaseSchema.superRefine((data, ctx) => {
    if (jenisId === 1) {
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
    if (!data.kodePos.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kodePos"], message: "Kode pos wajib diisi" });
    } else if (!/^\d{5}$/.test(data.kodePos.trim())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kodePos"], message: "Format kode pos harus 5 digit angka" });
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

export default function AjukanFasilitasiFormStep2Page() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jenisId = Number(searchParams.get("jenis") ?? "1");
  const [initialFormData] = useState<StoredStepTwoFormData>(getStoredStepTwoFormData);

  const stepTwoSchema = useMemo(() => createStepTwoSchema(jenisId), [jenisId]);

  const {
    control,
    handleSubmit,
    watch,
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

  const saveStep = handleSubmit((values) => {
    const existing = getStoredStepTwoFormData();
    const formData = {
      ...existing,
      ...(jenisId === 1
        ? {
            namaKegiatan: trim(values.namaKegiatan),
            tujuanKegiatan: trim(values.tujuanKegiatan),
            tanggalMulai: values.tanggalMulai,
            tanggalSelesai: values.tanggalSelesai,
            alamatLokasi: trim(values.alamatLokasi),
          }
        : {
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
    router.push(`/dashboard/ajukan-fasilitasi/form/step-3?jenis=${jenisId}`);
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
                      disabled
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
                    <div className="relative">
                      <select
                        id="kabupatenKota"
                        name={field.name}
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.value);
                          setValue("kecamatan", ""); // reset kecamatan
                        }}
                        className={`h-11 w-full appearance-none rounded-[10px] border ${errors.kabupatenKota ? "border-red-500" : "border-[rgba(38,43,67,0.22)]"} bg-white px-4 text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]`}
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
                    const selectedKab = watch("kabupatenKota");
                    const kecamatanList = selectedKab ? getKecamatanByKabupaten(selectedKab) : [];
                    return (
                      <div className="relative">
                        <select
                          id="kecamatan"
                          name={field.name}
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          disabled={!selectedKab}
                          className={`h-11 w-full appearance-none rounded-[10px] border ${errors.kecamatan ? "border-red-500" : "border-[rgba(38,43,67,0.22)]"} ${!selectedKab ? "bg-gray-50 cursor-not-allowed" : "bg-white"} px-4 text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]`}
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
                  render={({ field }) => (
                    <TextInput
                      id="kelurahanDesa"
                      name={field.name}
                      type="text"
                      placeholder="Masukan nama Kelurahan/Desa"
                      value={field.value}
                      isError={!!errors.kelurahanDesa}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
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
                      placeholder="Masukan kode pos"
                      value={field.value}
                      isError={!!errors.kodePos}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                {errors.kodePos && <ErrorText>{String(errors.kodePos.message)}</ErrorText>}
              </div>
            </div>
          </div>
        </form>

        <FormActionBar>
          <SecondaryLinkButton href="/dashboard/ajukan-fasilitasi">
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
