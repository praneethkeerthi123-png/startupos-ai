import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "focus-ring min-h-32 w-full rounded-md border border-black/10 bg-white px-3 py-3 text-sm text-foreground shadow-inner shadow-black/[0.03] placeholder:text-muted-foreground hover:border-black/20",
        className
      )}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";
