"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropZoneProps {
  onFileAccepted: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  isLoading?: boolean;
  error?: string | null;
}

export default function DropZone({
  onFileAccepted,
  accept = {
    "application/pdf": [".pdf"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  },
  maxSize = 5 * 1024 * 1024,
  isLoading = false,
  error = null,
}: DropZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileAccepted(acceptedFiles[0]);
      }
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled: isLoading,
  });

  const rejection = fileRejections[0]?.errors[0]?.message;

  return (
    <div
      {...getRootProps()}
      className={cn(
        "glass-card p-12 text-center cursor-pointer transition-all duration-300",
        isDragActive && "border-accent-primary bg-accent-primary/5 scale-[1.01]",
        isLoading && "opacity-50 cursor-not-allowed",
        (error || rejection) && "border-accent-danger/40"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4">
        {isLoading ? (
          <>
            <div className="w-12 h-12 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-text-secondary">Analyzing your resume...</p>
          </>
        ) : isDragActive ? (
          <>
            <Upload className="w-12 h-12 text-accent-primary animate-bounce" />
            <p className="text-accent-primary font-medium">Drop your resume here</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-2xl bg-accent-primary/10 flex items-center justify-center">
              <FileText className="w-8 h-8 text-accent-primary" />
            </div>
            <div>
              <p className="text-text-primary font-medium text-lg">
                Drop your resume here, or{" "}
                <span className="text-accent-primary">browse</span>
              </p>
              <p className="text-text-secondary text-sm mt-1">
                PDF or DOCX, max 5MB
              </p>
            </div>
          </>
        )}

        {(error || rejection) && (
          <div className="flex items-center gap-2 text-accent-danger text-sm mt-2">
            <AlertCircle size={16} />
            <span>{error || rejection}</span>
          </div>
        )}
      </div>
    </div>
  );
}
