import { cn } from "@/shadcn/lib/utils";
import React from "react";

export function Typography({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("prose prose-gray dark:prose-invert max-w-none text-sm leading-relaxed", className)}>
      {children}
    </div>
  );
}
