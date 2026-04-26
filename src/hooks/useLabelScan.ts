import { useState } from "react";
import { scanClothingLabel } from "@/lib/anthropic";
import { compressAndEncode } from "@/utils/imageUtils";
import { useWardrobeStore } from "@/stores/wardrobeStore";
import type { LabelScanResult } from "@/types/ai.types";

type ScanState =
  | "idle"
  | "compressing"
  | "scanning"
  | "success"
  | "error";

export function useLabelScan() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [error, setError] = useState<string | null>(null);
  const { setPendingScanResult } = useWardrobeStore();

  const scan = async (imageUri: string): Promise<LabelScanResult | null> => {
    setScanState("compressing");
    setError(null);
    try {
      const base64 = await compressAndEncode(imageUri);
      setScanState("scanning");
      const result = await scanClothingLabel(base64);
      setPendingScanResult(result);
      setScanState("success");
      return result;
    } catch (e: any) {
      setError(e.message ?? "Scan failed");
      setScanState("error");
      return null;
    }
  };

  const reset = () => {
    setScanState("idle");
    setError(null);
  };

  const isLoading = scanState === "compressing" || scanState === "scanning";
  const statusMessage =
    scanState === "compressing"
      ? "Preparing image..."
      : scanState === "scanning"
      ? "Analyzing label with AI..."
      : null;

  return { scan, scanState, isLoading, statusMessage, error, reset };
}
