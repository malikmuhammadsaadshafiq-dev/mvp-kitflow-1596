"use client";

import { useState, useRef } from "react";
import { Upload, FileJson, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropZoneProps {
  onFileSelect: (content: string, type: "json" | "csv") => void;
  accept?: string;
}

export function FileDropZone({ onFileSelect, accept = ".json,.csv" }: FileDropZoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB.");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const type = file.name.endsWith(".csv") ? "csv" : "json";
      onFileSelect(text, type);
    };
    reader.readAsText(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      className={cn(
        "relative border-2 border-dashed rounded-8px p-32px text-center transition-all duration-150",
        dragActive ? "border-accent bg-accent/10" : "border-border-default hover:border-border-strong bg-bg-raised"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-12px">
        <div className="flex gap-8px">
          <FileJson className="w-6 h-6 text-text-secondary" />
          <FileSpreadsheet className="w-6 h-6 text-text-secondary" />
        </div>
        <div>
          <p className="text-sm text-text-primary font-medium">Drop files here or click to browse</p>
          <p className="text-13px text-text-secondary mt-4px">Supports JSON and CSV up to 5MB</p>
        </div>
        <button
          onClick={() => inputRef.current?.click()}
          className="mt-8px flex items-center gap-6px px-12px py-6px text-13px font-medium text-accent hover:bg-accent/10 rounded-6px transition-colors"
        >
          <Upload className="w-4 h-4" />
          Select File
        </button>
      </div>
    </div>
  );
}