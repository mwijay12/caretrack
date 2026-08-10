"use client";

import LogoUploader from "@/components/settings/LogoUploader";
import { useCenterSettings } from "@/hooks/useCenterSettings";

interface LogoStepProps {
  onComplete: () => void;
}

export default function LogoStep({ onComplete }: LogoStepProps) {
  const { settings, uploadLogo, saving } = useCenterSettings();

  const handleUpload = async (file: File) => {
    const ok = await uploadLogo(file);
    if (ok) onComplete();
    return ok;
  };

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 leading-relaxed">
        💡 Your center logo will appear on generated PDF monthly reports, profile cards, and top navigation header. Recommended: PNG or SVG image.
      </div>

      <LogoUploader
        currentLogoURL={settings?.logoURL}
        onUpload={handleUpload}
        uploading={saving}
      />

      {settings?.logoURL && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium">
          ✓ Logo uploaded successfully!
        </div>
      )}
    </div>
  );
}
