import { useState, useRef } from "react";
import { CameraCapture } from "@/components/CameraCapture";
import { CategoryPicker } from "@/components/CategoryPicker";
import { ComplianceReport } from "@/components/ComplianceReport";
import { analyzeImage, compressImage } from "@/lib/analyzeImage";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import type { InspectionCategory, ComplianceResult } from "@/types/inspection";

type LoadingStep = "compressing" | "uploading" | "analysing" | null;

const STEP_LABELS: Record<Exclude<LoadingStep, null>, string> = {
  compressing: "Compressing…",
  uploading: "Uploading…",
  analysing: "Analysing…",
};

export default function Inspect() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<InspectionCategory | null>(null);
  const [loadingStep, setLoadingStep] = useState<LoadingStep>(null);
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const [error, setError] = useState("");
  // Keep a ref to the compressed image for upload after analysis
  const compressedRef = useRef<{ base64: string; mediaType: string } | null>(null);

  const handleCapture = (captured: File) => {
    setFile(captured);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(captured);
    setResult(null);
    compressedRef.current = null;
  };

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    compressedRef.current = null;
  };

  const loading = loadingStep !== null;
  const canSubmit = file && description.trim() && category && !loading;

  const handleSubmit = async () => {
    if (!file || !category || !user) return;
    setError("");

    // Step 1: Compress
    setLoadingStep("compressing");
    let compressed: { base64: string; mediaType: string };
    try {
      compressed = await compressImage(file);
      compressedRef.current = compressed;
    } catch (err: any) {
      setError(err.message || "Image compression failed");
      setLoadingStep(null);
      return;
    }

    // Step 2: Analyse with Claude
    setLoadingStep("analysing");
    let aiResult: Omit<ComplianceResult, "id" | "imageUrl" | "userId" | "createdAt" | "category">;
    try {
      aiResult = await analyzeImage({
        imageBase64: compressed.base64,
        mediaType: compressed.mediaType,
        description,
        category,
      });
    } catch (err: any) {
      setError(err.message || "Analysis failed");
      setLoadingStep(null);
      return;
    }

    // Step 3: Upload image to Supabase Storage
    setLoadingStep("uploading");
    let imageUrl = "";
    try {
      const ext = compressed.mediaType === "image/png" ? "png" : "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const blob = await fetch(`data:${compressed.mediaType};base64,${compressed.base64}`).then(
        (r) => r.blob(),
      );
      const { error: uploadError } = await supabase.storage
        .from("inspection-photos")
        .upload(path, blob, { contentType: compressed.mediaType });

      if (!uploadError) {
        const { data } = supabase.storage.from("inspection-photos").getPublicUrl(path);
        imageUrl = data.publicUrl;
      }
      // Non-fatal: if storage fails we still save the analysis result
    } catch {
      // Storage failure is non-fatal
    }

    // Step 4: Persist to inspections table
    const { data: row, error: dbError } = await supabase
      .from("inspections")
      .insert({
        user_id: user.id,
        image_url: imageUrl,
        description,
        category,
        compliant: aiResult.compliant,
        confidence: aiResult.confidence,
        summary: aiResult.summary,
        details: aiResult.details,
        relevant_standards: aiResult.relevantStandards,
        defects: aiResult.defects,
        recommendations: aiResult.recommendations,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Failed to save inspection:", dbError);
      // Still show the result even if save failed
      toast.error("Result shown but could not be saved to history.");
    } else {
      toast.success("Inspection saved!");
    }

    const fullResult: ComplianceResult = {
      ...aiResult,
      id: row?.id ?? crypto.randomUUID(),
      imageUrl,
      userId: user.id,
      category,
      createdAt: row?.created_at ?? new Date().toISOString(),
    };

    setResult(fullResult);
    setLoadingStep(null);
  };

  return (
    <div className="px-5 pt-8 pb-24">
      <h1 className="mb-6 text-xl font-bold">New Inspection</h1>

      <div className="space-y-5">
        {/* Step 1: Photo */}
        <CameraCapture
          onCapture={handleCapture}
          preview={preview}
          onClear={handleClear}
        />

        {/* Step 2: Category */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-400">
            What trade is this?
          </label>
          <CategoryPicker selected={category} onSelect={setCategory} />
        </div>

        {/* Step 3: Description */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-400">
            Briefly describe what you're looking at
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Copper pipe brackets under bathroom slab, 25mm pipe"
            rows={3}
            className="w-full resize-none rounded-xl bg-buddy-mid px-4 py-3 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-buddy-dark transition-opacity disabled:opacity-30"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              {loadingStep ? STEP_LABELS[loadingStep] : "Working…"}
            </>
          ) : (
            <>
              <Send size={20} />
              Check Compliance
            </>
          )}
        </button>

        {error && <p className="text-sm text-red-400">{error}</p>}

        {result && <ComplianceReport result={result} />}
      </div>
    </div>
  );
}
