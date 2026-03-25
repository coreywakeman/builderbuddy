import { useRef, useCallback } from "react";

/**
 * Thin wrapper around a file input element that opens the device camera.
 * Preview and file state are managed by the parent (Inspect) to avoid duplication.
 */
export function useCamera() {
  const inputRef = useRef<HTMLInputElement>(null);

  const openCamera = useCallback(() => {
    // Reset value so onChange fires even if the same file is chosen again
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.click();
  }, []);

  return { inputRef, openCamera };
}
