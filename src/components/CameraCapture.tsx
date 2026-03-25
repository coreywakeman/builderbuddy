import { Camera, X, RotateCcw } from "lucide-react";
import { useCamera } from "@/hooks/useCamera";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  preview: string | null;
  onClear: () => void;
}

export function CameraCapture({
  onCapture,
  preview,
  onClear,
}: CameraCaptureProps) {
  const { inputRef, openCamera } = useCamera();

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onCapture(file);
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative overflow-hidden rounded-2xl">
          <img
            src={preview}
            alt="Captured"
            className="w-full max-h-80 object-cover"
          />
          <div className="absolute top-3 right-3 flex gap-2">
            <button
              onClick={onClear}
              className="rounded-full bg-black/60 p-2 text-white backdrop-blur-sm"
            >
              <X size={20} />
            </button>
            <button
              onClick={openCamera}
              className="rounded-full bg-black/60 p-2 text-white backdrop-blur-sm"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={openCamera}
          className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-gray-600 p-12 text-gray-400 transition-colors active:border-primary-500 active:text-primary-500"
        >
          <Camera size={48} />
          <span className="text-lg font-medium">Take Photo</span>
          <span className="text-sm">Tap to open camera</span>
        </button>
      )}
    </div>
  );
}
