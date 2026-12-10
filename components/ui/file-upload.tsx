"use client";
import { cn } from "@/lib/utils";
import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IconUpload, IconX, IconCheck, IconPhoto } from "@tabler/icons-react";
import { useDropzone, DropzoneOptions } from "react-dropzone";

const mainVariant = {
  initial: {
    x: 0,
    y: 0,
  },
  animate: {
    x: 18,
    y: -18,
    opacity: 0.95,
  },
};

const secondaryVariant = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
  },
};

export interface FileUploadProps {
  onChange?: (files: File[]) => void;
  onRemove?: (index: number) => void;
  files?: File[];
  accept?: Record<string, string[]> | string;
  maxFiles?: number;
  isUploading?: boolean;
  uploadProgress?: string | null;
  className?: string;
  previewUrl?: string | null;
}

export const FileUpload = ({
  onChange,
  onRemove,
  files: controlledFiles,
  accept,
  maxFiles = 1,
  isUploading = false,
  uploadProgress,
  className,
  previewUrl,
}: FileUploadProps) => {
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Support controlled or uncontrolled files
  const activeFiles = controlledFiles !== undefined ? controlledFiles : internalFiles;

  // Generate local preview URLs for images
  useEffect(() => {
    const newPreviews: Record<string, string> = {};
    activeFiles.forEach((file) => {
      if (file.type.startsWith("image/")) {
        newPreviews[file.name] = URL.createObjectURL(file);
      }
    });
    setLocalPreviews(newPreviews);

    return () => {
      Object.values(newPreviews).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [activeFiles]);

  const handleFileChange = (newFiles: File[]) => {
    if (!newFiles.length) return;
    const updated = maxFiles === 1 ? [newFiles[0]] : [...activeFiles, ...newFiles];
    if (controlledFiles === undefined) {
      setInternalFiles(updated);
    }
    onChange && onChange(updated);
  };

  const handleRemove = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (onRemove) {
      onRemove(index);
    } else {
      const updated = activeFiles.filter((_, i) => i !== index);
      if (controlledFiles === undefined) {
        setInternalFiles(updated);
      }
      onChange && onChange(updated);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  // Build dropzone accept object if passed as string or object
  const dropzoneAccept: Record<string, string[]> | undefined =
    typeof accept === "string"
      ? { [accept]: [] }
      : accept;

  const { getRootProps, isDragActive } = useDropzone({
    multiple: maxFiles > 1,
    noClick: true,
    disabled: isUploading,
    accept: dropzoneAccept,
    onDrop: handleFileChange,
    onDropRejected: (error) => {
      console.warn("Dropzone rejected:", error);
    },
  });

  return (
    <div className={cn("w-full", className)} {...getRootProps()}>
      <motion.div
        onClick={handleClick}
        whileHover={!activeFiles.length && !isUploading ? "animate" : undefined}
        className={cn(
          "group/file relative block w-full cursor-pointer overflow-hidden rounded-2xl border p-6 transition-all duration-300",
          "border-cyan-500/25 bg-[#091b30]/80 hover:border-cyan-400/50 hover:bg-[#091b30]/95 hover:shadow-[0_0_35px_rgba(6,182,212,0.15)]",
          isDragActive && "border-cyan-400 bg-cyan-950/40 ring-2 ring-cyan-400/40",
          isUploading && "cursor-not-allowed opacity-90 border-cyan-400/60"
        )}
      >
        <input
          ref={fileInputRef}
          id="file-upload-handle"
          type="file"
          accept={typeof accept === "string" ? accept : undefined}
          onChange={(e) => handleFileChange(Array.from(e.target.files || []))}
          className="hidden"
          disabled={isUploading}
        />

        {/* Ambient Grid Pattern background */}
        <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,white_30%,transparent_80%)] pointer-events-none opacity-60">
          <GridPattern />
        </div>

        {/* Pulsing scanning beam when uploading */}
        {isUploading && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-50">
            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: "200%" }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="w-full h-12 bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent"
            />
          </div>
        )}

        <div className="flex flex-col items-center justify-center relative z-20">
          <p className="font-sans text-sm md:text-base font-bold text-sky-100 flex items-center gap-2">
            <IconPhoto className="w-4 h-4 text-cyan-400" />
            {activeFiles.length > 0 ? "Selected Photo File" : "Upload Photo"}
          </p>
          <p className="mt-1 font-sans text-xs font-normal text-sky-300/70 text-center max-w-sm">
            {activeFiles.length > 0
              ? "Click below or drag another image to replace"
              : "Drag & drop your photo here or click to browse files"}
          </p>

          <div className="relative mx-auto mt-6 w-full max-w-xl">
            <AnimatePresence>
              {activeFiles.length > 0 &&
                activeFiles.map((file, idx) => {
                  const previewSrc = previewUrl || localPreviews[file.name];
                  const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
                  const fileSizeKB = (file.size / 1024).toFixed(0);
                  const isImage = file.type.startsWith("image/");

                  return (
                    <motion.div
                      key={"file-" + idx + "-" + file.name}
                      layoutId={idx === 0 ? "file-upload" : "file-upload-" + idx}
                      initial={{ opacity: 0, y: 15, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className={cn(
                        "relative z-40 mx-auto flex w-full flex-col sm:flex-row items-center gap-4 overflow-hidden rounded-xl",
                        "bg-[#0e2a4d]/90 border border-cyan-500/40 p-4 shadow-xl shadow-[#020e21]/60 backdrop-blur-md"
                      )}
                    >
                      {/* Image Thumbnail Preview */}
                      {previewSrc && isImage ? (
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden shrink-0 border border-cyan-400/40 bg-black/40">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={previewSrc}
                            alt="Upload preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <span className="absolute bottom-1 right-1 text-[9px] font-mono px-1 py-0.5 rounded bg-black/70 text-cyan-300">
                            IMG
                          </span>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-400">
                          <IconUpload className="w-8 h-8" />
                        </div>
                      )}

                      {/* File Info */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between w-full">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-xs sm:text-sm font-semibold text-sky-100 truncate"
                              title={file.name}
                            >
                              {file.name}
                            </motion.p>
                            <p className="text-[11px] text-sky-300/70 mt-0.5">
                              Modified {new Date(file.lastModified).toLocaleDateString()}
                            </p>
                          </div>

                          {/* Remove button */}
                          {!isUploading && (
                            <button
                              type="button"
                              onClick={(e) => handleRemove(e, idx)}
                              className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-300 hover:text-rose-100 transition-colors shadow-sm cursor-pointer shrink-0"
                              title="Remove file"
                            >
                              <IconX className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Badges / Upload Status */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
                            {Number(fileSizeMB) >= 1 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`}
                          </span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#091b30] border border-cyan-900/60 text-sky-300 truncate max-w-[120px]">
                            {file.type || "image file"}
                          </span>
                          {isUploading ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 flex items-center gap-1.5 animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                              {uploadProgress || "Uploading..."}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                              <IconCheck className="w-3 h-3 text-teal-400" /> Ready
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </AnimatePresence>

            {/* Empty State: Aceternity Upload Box with physics animation */}
            {!activeFiles.length && (
              <>
                <motion.div
                  layoutId="file-upload"
                  variants={mainVariant}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                  }}
                  className={cn(
                    "relative z-40 mx-auto mt-2 flex h-32 w-full max-w-[9.5rem] items-center justify-center rounded-2xl",
                    "bg-[#0e2a4d] border border-cyan-500/40 shadow-[0px_10px_35px_rgba(2,14,33,0.7)] group-hover/file:border-cyan-400 group-hover/file:shadow-[0_0_25px_rgba(6,182,212,0.35)] transition-colors"
                  )}
                >
                  {isDragActive ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center gap-1 text-cyan-300"
                    >
                      <span className="text-xs font-bold">Drop here!</span>
                      <IconUpload className="h-6 w-6 text-cyan-400 animate-bounce" />
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-center px-2">
                      <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 group-hover/file:scale-110 transition-transform">
                        <IconUpload className="h-6 w-6 text-cyan-300" />
                      </div>
                      <span className="text-xs font-semibold text-sky-100 group-hover/file:text-cyan-200">
                        Choose photo
                      </span>
                    </div>
                  )}
                </motion.div>

                {/* Secondary dashed outline card that is revealed on hover */}
                <motion.div
                  variants={secondaryVariant}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="absolute inset-0 z-30 mx-auto mt-2 flex h-32 w-full max-w-[9.5rem] items-center justify-center rounded-2xl border-2 border-dashed border-cyan-400/80 bg-cyan-950/30 opacity-0"
                />
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export function GridPattern() {
  const columns = 36;
  const rows = 10;
  return (
    <div className="flex shrink-0 scale-105 flex-wrap items-center justify-center gap-x-1.5 gap-y-1.5">
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: columns }).map((_, col) => {
          const index = row * columns + col;
          return (
            <div
              key={`${col}-${row}`}
              className={cn(
                "h-8 w-8 shrink-0 rounded-md transition-colors duration-300",
                index % 2 === 0
                  ? "bg-[#091b30]/50"
                  : "bg-[#0c2847]/40 shadow-[0px_0px_1px_1.5px_rgba(6,182,212,0.12)_inset]"
              )}
            />
          );
        }),
      )}
    </div>
  );
}
