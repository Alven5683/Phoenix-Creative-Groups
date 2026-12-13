"use client";

import { useId } from "react";
import Photo from "@/components/Photo";
import UploadButton from "@/components/admin/UploadButton";

type ImageFieldProps = { label: string; value: string; onChange: (url: string) => void; previewClassName?: string };

export default function ImageField({ label, value, onChange, previewClassName = "aspect-[16/10] w-40 rounded-control" }: ImageFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {value && <Photo src={value} alt="Preview" className={`mb-3 ${previewClassName}`} />}
      <input
        id={id}
        type="text"
        inputMode="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste a link, or upload a file"
        className="field"
      />
      <div className="mt-2.5 flex flex-wrap gap-2">
        <UploadButton onUploaded={onChange} />
        {value && (
          <button type="button" className="btn btn-danger btn-small" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
