"use client";

import { useState, useRef } from "react";
import { Camera, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PhotoUploadProps {
  value?: string;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}

export default function PhotoUpload({
  value,
  onChange,
  disabled = false,
}: PhotoUploadProps) {
  const [preview, setPreview] = useState<string | null>(value || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      onChange(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative group cursor-pointer"
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <Avatar className="w-28 h-28 border-2 border-dashed border-gray-300 group-hover:border-brand-500 transition-colors">
          <AvatarImage src={preview || ""} className="object-cover" />
          <AvatarFallback className="bg-brand-50 text-brand-600 flex flex-col items-center justify-center">
            <Camera className="w-8 h-8 text-brand-400 mb-1" />
            <span className="text-[10px] font-medium">Upload Photo</span>
          </AvatarFallback>
        </Avatar>

        {preview && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled}
      />
      <p className="text-xs text-muted-foreground text-center">
        JPG, PNG or WebP. Max 5MB.
      </p>
    </div>
  );
}
