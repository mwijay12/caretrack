"use client";

import { useQRCode } from "@/hooks/useQRCode";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export default function QRCodeDisplay({
  value,
  size = 88,
  className,
}: QRCodeDisplayProps) {
  const { dataURL, loading } = useQRCode(value, size);

  if (loading) {
    return (
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: "#f3f4f6",
          borderRadius: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        className={className}
      >
        <div
          style={{
            width: "12px",
            height: "12px",
            borderRadius: "50%",
            backgroundColor: "#d1d5db",
          }}
        />
      </div>
    );
  }

  if (!dataURL) {
    return (
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: "#f9fafb",
          border: "1px dashed #d1d5db",
          borderRadius: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        className={className}
      >
        <span style={{ fontSize: "8px", color: "#9ca3af", fontFamily: "sans-serif" }}>
          QR
        </span>
      </div>
    );
  }

  return (
    <img
      src={dataURL}
      alt={`QR Code: ${value}`}
      style={{
        width: size,
        height: size,
        imageRendering: "pixelated",
      }}
      className={className}
    />
  );
}
