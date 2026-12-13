"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { HelpText } from "@/components/atoms/HelpText";

export interface ImageUploadFieldProps {
  previewUrl: string | null;
  fileName?: string | null;
  description?: string;
  help?: string;
  accept?: string;
  previewClassName?: string;
  onUpload: (file: File) => Promise<boolean>;
}

export function ImageUploadField({
  previewUrl,
  fileName,
  description,
  help,
  accept = "image/jpeg,image/png,image/webp",
  previewClassName = "h-40 w-32",
  onUpload,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | undefined>();
  const [uploading, setUploading] = useState(false);

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    try {
      const success = await onUpload(file);
      if (success) {
        setFile(undefined);
        if (inputRef.current) inputRef.current.value = "";
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {description && (
        <p className="font-body text-body-sm leading-5 text-ink-variant">{description}</p>
      )}
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={`${previewClassName} shrink-0 overflow-hidden rounded-xl border border-hairline bg-canvas`}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={fileName ?? "Preview"} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-brand-300">
              <Icon name="image" size={30} />
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2.5">
          <label className="focus-ring block cursor-pointer rounded-xl border border-dashed border-hairline bg-canvas/70 px-4 py-3 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={(e) => setFile(e.target.files?.[0])}
              className="sr-only"
            />
            <span className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-brand-700">
              <Icon name="image" size={15} />
              {file ? "Ganti pilihan" : "Pilih gambar"}
            </span>
            <span className="mt-1 block truncate font-body text-body-sm text-ink-variant">
              {file ? file.name : "JPG, PNG, atau WebP · maks. 5 MB"}
            </span>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUpload}
            loading={uploading}
            disabled={!file}
          >
            Unggah gambar
          </Button>
          {help && <HelpText>{help}</HelpText>}
        </div>
      </div>
    </div>
  );
}
