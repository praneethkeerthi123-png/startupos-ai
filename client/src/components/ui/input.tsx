import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "focus-ring flex h-11 w-full rounded-md border border-black/10 bg-white px-3 text-sm text-foreground shadow-inner shadow-black/[0.03] placeholder:text-muted-foreground hover:border-black/20",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
