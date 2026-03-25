import type { InspectionCategory } from "@/types/inspection";

interface AnalysisRequest {
  imageBase64: string;
  mediaType: string;
  description: string;
  category: InspectionCategory;
}

/**
 * Compress and resize an image File before encoding to base64.
 * Targets ≤ 1280 px on the longest side at 0.85 JPEG quality.
 * This keeps the request body well under Vercel's 4.5 MB limit.
 */
export function compressImage(file: File): Promise<{ base64: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const MAX_PX = 1280;
    const QUALITY = 0.85;
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_PX || height > MAX_PX) {
        if (width > height) {
          height = Math.round((height * MAX_PX) / width);
          width = MAX_PX;
        } else {
          width = Math.round((width * MAX_PX) / height);
          height = MAX_PX;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas not supported"));
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Image compression failed"));
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve({ base64: result.split(",")[1], mediaType: "image/jpeg" });
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        },
        "image/jpeg",
        QUALITY,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image"));
    };

    img.src = objectUrl;
  });
}

export async function analyzeImage(request: AnalysisRequest) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    // Forward the server's error message instead of swallowing it
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `Analysis failed (${response.status})`);
  }

  return response.json();
}
