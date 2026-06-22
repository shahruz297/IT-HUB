"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { compressImage, formatFileSize } from "@/lib/compress-image";
import { Camera, Loader2, RefreshCw } from "lucide-react";

interface PhotoCaptureProps {
  label: string;
  hint?: string;
  onSubmit: (formData: FormData) => Promise<{ error?: string; success?: boolean } | void>;
  submitLabel: string;
  extraFields?: React.ReactNode;
  onCancel?: () => void;
  onSuccess?: () => void;
}

export function PhotoCapture({
  label,
  hint = "Сфотографируйте себя или коллегу на объекте",
  onSubmit,
  submitLabel,
  extraFields,
  onCancel,
  onSuccess,
}: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileSize, setFileSize] = useState("");
  const [error, setError] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Выберите изображение");
      return;
    }

    setCompressing(true);
    setError("");

    try {
      const compressed = await compressImage(selected);
      if (preview) URL.revokeObjectURL(preview);
      setFile(compressed);
      setPreview(URL.createObjectURL(compressed));
      setFileSize(formatFileSize(compressed.size));
    } catch {
      if (selected.size < 2 * 1024 * 1024) {
        setFile(selected);
        setPreview(URL.createObjectURL(selected));
        setFileSize(formatFileSize(selected.size));
      } else {
        setError("Фото слишком большое. Попробуйте переснять");
      }
    } finally {
      setCompressing(false);
    }
  }

  function resetPhoto() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
    setFileSize("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      formData.set("photo", file);

      const result = await onSubmit(formData);

      if (result?.error) {
        setError(result.error);
      } else {
        onSuccess?.();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      setError(msg.includes("digest") ? "Ошибка сервера. Перезапустите npm run dev" : msg);
    } finally {
      setSubmitting(false);
    }
  }

  const busy = compressing || submitting;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center">
        <p className="text-white font-medium mb-1">{label}</p>
        <p className="text-xs text-zinc-500">{hint}</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={handleFileChange}
        disabled={busy}
      />

      {compressing && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-blue-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          Подготовка фото...
        </div>
      )}

      {!compressing && !preview && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-blue-500/30 bg-blue-500/5 py-12 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/20">
            <Camera className="h-8 w-8 text-blue-400" />
          </div>
          <span className="text-sm text-blue-400 font-medium">Открыть камеру</span>
        </button>
      )}

      {!compressing && preview && (
        <div className="relative rounded-2xl overflow-hidden border border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Превью" className="w-full max-h-72 object-cover" />
          <button
            type="button"
            onClick={resetPhoto}
            disabled={busy}
            className="absolute top-3 right-3 flex items-center gap-1 rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white hover:bg-black/80 disabled:opacity-50"
          >
            <RefreshCw className="h-3 w-3" />
            Переснять
          </button>
          {fileSize && (
            <div className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-2 py-1 text-xs text-zinc-300">
              {fileSize}
            </div>
          )}
        </div>
      )}

      {extraFields}

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        {onCancel && (
          <Button type="button" variant="ghost" className="flex-1" onClick={onCancel} disabled={busy}>
            Отмена
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={busy || !file}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Отправка...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
