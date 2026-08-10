"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";

export interface UseQRCodeReturn {
  dataURL: string | null;
  loading: boolean;
  error: string | null;
}

export function useQRCode(text: string, size: number = 88): UseQRCodeReturn {
  const [dataURL, setDataURL] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!text) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function generate() {
      try {
        setLoading(true);
        setError(null);

        const url = await QRCode.toDataURL(text, {
          width: size,
          margin: 1,
          errorCorrectionLevel: "M",
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
          type: "image/png",
        });

        if (!cancelled) {
          setDataURL(url);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to generate QR code.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    generate();

    return () => {
      cancelled = true;
    };
  }, [text, size]);

  return { dataURL, loading, error };
}
