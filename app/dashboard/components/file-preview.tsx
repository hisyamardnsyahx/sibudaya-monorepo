"use client";

import type { ReactNode } from "react";

export type FilePreviewState = {
  title: string;
  url: string;
  isImage?: boolean;
};

export function isImagePreviewPath(path: string) {
  return /\.(jpe?g|png|webp|gif|bmp|avif)(\?.*)?$/i.test(path);
}

export function shouldRenderPreviewAsImage(preview: FilePreviewState) {
  return Boolean(preview.isImage || isImagePreviewPath(preview.title) || isImagePreviewPath(preview.url));
}

export function getFilePreviewTitle(path: string, fallback: string): string {
  const filename = path.split(/[\\/]/).pop()?.split("?")[0];
  if (!filename) return fallback;
  try {
    return decodeURIComponent(filename);
  } catch {
    return filename;
  }
}

export function releaseFilePreview(preview: FilePreviewState | null) {
  if (preview?.url.startsWith("blob:")) URL.revokeObjectURL(preview.url);
}

function DocumentListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FilePreviewBadge({
  label = "Preview",
  loadingLabel = "Membuka...",
  isLoading = false,
  disabled = false,
  onClick,
}: {
  label?: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      onClick={onClick}
      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#c23513] bg-[rgba(194,53,19,0.06)] px-3 py-1.5 text-[12px] font-semibold text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <DocumentListIcon />
      <span className="min-w-0 truncate">{isLoading ? loadingLabel : label}</span>
    </button>
  );
}

export function FilePreviewPill({ label = "Preview" }: { label?: string }) {
  return (
    <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#c23513] bg-[rgba(194,53,19,0.06)] px-3 py-1.5 text-[12px] font-semibold text-[#c23513]">
      <DocumentListIcon />
      <span className="min-w-0 truncate" title={label}>{label}</span>
    </div>
  );
}

export function SelectedFileBadge({ filename, prefix = "File dipilih:" }: { filename: string; prefix?: string }) {
  return (
    <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#c23513] bg-[rgba(194,53,19,0.06)] px-3 py-1.5 text-[12px] font-semibold text-[#c23513]">
      <DocumentListIcon />
      <span className="min-w-0 truncate" title={filename}>
        {prefix} {filename}
      </span>
    </div>
  );
}

export function FileUploadButton({
  children = "Upload ulang",
  accept = "application/pdf,image/*",
  onChange,
}: {
  children?: ReactNode;
  accept?: string;
  onChange: (file: File | null) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#c23513] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#a62c10]">
      {children}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </label>
  );
}

export function FilePreviewModal({ preview, onClose }: { preview: FilePreviewState | null; onClose: () => void }) {
  if (!preview) return null;

  const renderAsImage = shouldRenderPreviewAsImage(preview);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 px-4 py-6" onClick={onClose} role="dialog" aria-modal="true" aria-label="Preview file">
      <div className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_80px_rgba(0,0,0,0.28)]" onClick={(event) => event.stopPropagation()}>
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[rgba(38,43,67,0.12)] px-5">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-[rgba(38,43,67,0.9)]">Preview File</p>
            <p className="truncate text-[12px] text-[rgba(38,43,67,0.55)]">{preview.title}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a href={preview.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-[#c23513] px-3 py-1.5 text-[13px] font-medium text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.08)]">
              Open in new tab
            </a>
            <a href={preview.url} download={preview.title} className="rounded-lg border border-[rgba(38,43,67,0.18)] px-3 py-1.5 text-[13px] font-medium text-[rgba(38,43,67,0.78)] transition-colors hover:bg-[rgba(38,43,67,0.04)]">
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              className="flex size-9 items-center justify-center rounded-full text-[22px] leading-none text-[rgba(38,43,67,0.65)] transition-colors hover:bg-[rgba(38,43,67,0.08)]"
              aria-label="Tutup preview"
            >
              ×
            </button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[rgba(38,43,67,0.04)] p-4">
          {renderAsImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview.url} alt={preview.title} className="max-h-full max-w-full object-contain" />
          ) : (
            <iframe src={preview.url} title={preview.title} className="h-full w-full border-0 bg-white" />
          )}
        </div>
      </div>
    </div>
  );
}
