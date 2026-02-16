"use client";

import { X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
}

export function Toast({ message, type = "info", onClose }: ToastProps) {
  const icons = {
    success: <CheckCircle className="w-4 h-4 text-semantic-success" />,
    error: <AlertCircle className="w-4 h-4 text-semantic-error" />,
    info: <AlertCircle className="w-4 h-4 text-accent" />,
  };

  return (
    <div className="fixed bottom-24px right-24px z-50 fade-in">
      <div className={cn(
        "flex items-center gap-12px px-16px py-12px rounded-8px shadow-lg",
        "bg-bg-raised border border-border-default"
      )}>
        {icons[type]}
        <span className="text-sm text-text-primary">{message}</span>
        <button
          onClick={onClose}
          className="p-4px hover:bg-bg-hover rounded-6px transition-colors"
        >
          <X className="w-4 h-4 text-text-secondary" />
        </button>
      </div>
    </div>
  );
}