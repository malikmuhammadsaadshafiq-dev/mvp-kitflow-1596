"use client";

import { useEffect } from "react";
import { X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
}

export function Toast({ message, type = "info", onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={cn(
      "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-in slide-in-from-bottom-2",
      "bg-bg-raised border-border-default",
      type === "success" && "border-l-4 border-l-success",
      type === "error" && "border-l-4 border-l-error"
    )}>
      {type === "success" && <CheckCircle className="w-4 h-4 text-success" />}
      {type === "error" && <AlertCircle className="w-4 h-4 text-error" />}
      <span className="text-sm text-text-primary">{message}</span>
      <button onClick={onClose} className="p-1 hover:bg-bg-hover rounded">
        <X className="w-4 h-4 text-text-secondary" />
      </button>
    </div>
  );
}