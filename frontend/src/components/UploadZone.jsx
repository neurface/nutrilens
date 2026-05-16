import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Camera, Sparkles, X, RefreshCcw, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function UploadZone({ onAnalyze, isAnalyzing }) {
  const [preview, setPreview] = useState(null);
  const [fileMime, setFileMime] = useState("image/jpeg");

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Sadece JPG, PNG veya WEBP formatları desteklenir.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error("Görsel boyutu 8MB'dan büyük olamaz.");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setPreview(dataUrl);
    setFileMime(file.type === "image/jpg" ? "image/jpeg" : file.type);
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles[0]) handleFile(acceptedFiles[0]);
  }, [handleFile]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  const handleCamera = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = () => {
    if (!preview) {
      toast.error("Lütfen önce bir fotoğraf yükleyin.");
      return;
    }
    onAnalyze(preview, fileMime);
  };

  const handleReset = () => {
    setPreview(null);
  };

  return (
    <div className="w-full" data-testid="upload-zone">
      <div
        {...getRootProps()}
        className={`relative glass-strong overflow-hidden transition-all duration-300 ${
          isDragActive ? "border-gold ring-2 ring-yellow-500/40" : ""
        }`}
        style={{ minHeight: "360px" }}
      >
        <input {...getInputProps()} data-testid="file-input" />

        {!preview ? (
          <div className="flex flex-col items-center justify-center text-center p-10 sm:p-16 min-h-[360px]">
            <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <UploadCloud className="w-9 h-9 text-gold" strokeWidth={1.5} />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-white mb-3">
              Yemek Fotoğrafını Sürükle Bırak
            </h3>
            <p className="text-slate-400 text-sm sm:text-base max-w-md mb-8 leading-relaxed">
              Tabağındaki yemeği analiz etmek için JPG, PNG veya WEBP formatında bir
              görsel yükle. Yapay zeka saniyeler içinde besin değerlerini hesaplar.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={open}
                className="btn-ghost px-6 py-3 rounded-full inline-flex items-center gap-2"
                data-testid="choose-file-btn"
              >
                <ImageIcon className="w-4 h-4" />
                Galeriden Seç
              </button>
              <label
                className="btn-primary px-6 py-3 rounded-full inline-flex items-center gap-2 cursor-pointer"
                data-testid="camera-btn"
              >
                <Camera className="w-4 h-4" />
                Fotoğraf Çek
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleCamera}
                />
              </label>
            </div>
            <p className="label-tag mt-8">Maks 8MB · JPG · PNG · WEBP</p>
          </div>
        ) : (
          <div className="relative">
            <img
              src={preview}
              alt="Yemek önizleme"
              className="w-full h-[360px] sm:h-[460px] object-cover"
              data-testid="preview-image"
            />
            {isAnalyzing && (
              <>
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center">
                    <Sparkles className="w-10 h-10 text-gold mx-auto mb-3 softpulse" />
                    <p className="font-serif text-2xl text-white">Yapay zeka analiz ediyor…</p>
                    <p className="text-slate-300 text-sm mt-2 font-mono">
                      Tabak ölçülüyor · porsiyon hesaplanıyor
                    </p>
                  </div>
                </div>
                <div className="scanner" />
              </>
            )}
            {!isAnalyzing && (
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={handleReset}
                  className="btn-ghost p-2 rounded-full"
                  data-testid="reset-btn"
                  title="Sıfırla"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {preview && !isAnalyzing && (
        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <button
            onClick={handleAnalyze}
            className="btn-primary px-8 py-4 rounded-full flex-1 inline-flex items-center justify-center gap-2 text-base"
            data-testid="analyze-btn"
          >
            <Sparkles className="w-5 h-5" />
            Yemeği Analiz Et
          </button>
          <button
            onClick={handleReset}
            className="btn-ghost px-6 py-4 rounded-full inline-flex items-center justify-center gap-2"
            data-testid="change-photo-btn"
          >
            <RefreshCcw className="w-4 h-4" />
            Fotoğrafı Değiştir
          </button>
        </div>
      )}
    </div>
  );
}
