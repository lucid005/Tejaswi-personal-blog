"use client";

import Image from "next/image";
import { ChangeEvent, useEffect, useState } from "react";
import * as ui from "@/components/admin/ui";

type CoverImageFieldProps = {
  currentUrl?: string | null;
};

export default function CoverImageField({ currentUrl }: CoverImageFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  const visiblePreview = previewUrl || currentUrl;

  return (
    <div className="grid gap-4">
      <label className={ui.label}>
        Upload a cover image
        <input
          accept="image/jpeg,image/png,image/webp"
          className={ui.input}
          name="coverImageFile"
          onChange={handleFileChange}
          type="file"
        />
      </label>
      <label className={ui.label}>
        Or paste an image URL
        <input
          className={ui.input}
          defaultValue={currentUrl ?? ""}
          name="coverImageUrl"
          placeholder="https://..."
          type="url"
        />
      </label>
      {visiblePreview ? (
        <div className="max-w-xl overflow-hidden border border-hairline bg-surface">
          <Image
            alt=""
            className="aspect-[1.8] h-auto w-full object-cover"
            height={500}
            src={visiblePreview}
            unoptimized={visiblePreview.startsWith("blob:")}
            width={900}
          />
        </div>
      ) : (
        <div
          className={`grid min-h-[140px] max-w-xl place-items-center border border-dashed border-hairline ${ui.meta}`}
        >
          No cover selected
        </div>
      )}
      <p className={ui.hint}>JPG, PNG or WebP, up to 5MB.</p>
    </div>
  );
}
