"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={cn(
            "w-full h-32px px-10px bg-transparent border rounded-6px text-sm",
            "transition-all duration-150 ease-out",
            "placeholder:text-text-tertiary",
            "focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15",
            error ? "border-semantic-error focus:ring-semantic-error/15" : "border-border-default hover:border-border-strong",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-4px text-13px text-semantic-error">{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";