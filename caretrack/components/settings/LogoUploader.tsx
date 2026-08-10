"use client";

import { useState, useRef } from "react";
import { Upload, ImageIcon, Loader2, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoUploaderProps {
  currentLogoURL?: string;
  onUpload: (file: File) => Promise<boolean>;
  uploading: boolean;
}

export default function LogoUploader({
  currentLogoURL,
  onUpload,
  uploading,
}: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const displayURL = preview || currentLogoURL || null;

  const handleFile = async (file: File) => {
    setFileError(null);
    setUploadSuccess(false);

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setFileError("File must be smaller than 2MB.");
      return;
    }

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowed.includes(file.type)) {
      setFileError("Only JPEG, PNG, WebP, or SVG files are accepted.");
      return;
    }

    const objectURL = URL.createObjectURL(file);
    setPreview(objectURL);

    const ok = await onUpload(file);
    if (ok) {
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } else {
      setPreview(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "w-20 h-20 rounded-xl border-2 border-dashed",
            "flex items-center justify-center overflow-hidden",
            "bg-gray-50 transition-colors shrink-0",
            displayURL ? "border-brand-200 bg-white" : "border-gray-200"
          )}
        >
          {displayURL ? (
            <Image
              src={displayURL}
              alt="Center logo"
              width={80}
              height={80}
              className="w-full h-full object-contain p-1"
              unoptimized
            />
          ) : (
            <ImageIcon className="w-8 h-8 text-gray-300" />
          )}
        </div>

        <div className="flex-1">
          <p className="text-sm font-medium text-gray-700">Center Logo</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            JPEG, PNG, WebP, or SVG · Max 2MB
          </p>
          <p className="text-xs text-muted-foreground">
            Recommended: 200×200px square
          </p>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-xl p-5 text-center",
          "transition-all duration-200 cursor-pointer",
          dragOver
            ? "border-brand-400 bg-brand-50"
            : "border-gray-200 hover:border-brand-300 hover:bg-gray-50",
          uploading && "pointer-events-none opacity-60"
        )}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
            <p className="text-xs text-muted-foreground">
              Uploading logo...
            </p>
          </div>
        ) : uploadSuccess ? (
          <div className="flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            <p className="text-xs text-emerald-700 font-medium">
              Logo uploaded successfully!
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="w-6 h-6 text-gray-400" />
            <p className="text-xs text-muted-foreground">
              <span className="text-brand-600 font-medium">
                Click to upload
              </span>{" "}
              or drag and drop
            </p>
          </div>
        )}
      </div>

      {fileError && <p className="text-xs text-red-600">{fileError}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}
