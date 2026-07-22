import { type HTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const pillVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
  {
    variants: {
      tone: {
        primary: "bg-primary-50 text-primary-700",
        gold: "bg-gold-100 text-gold-700",
        success: "bg-success-500 text-white",
        danger: "bg-danger-500/10 text-danger-600",
        neutral: "bg-gray-100 text-gray-500",
      },
    },
    defaultVariants: {
      tone: "primary",
    },
  }
);

interface PillProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof pillVariants> {}

export const Pill = forwardRef<HTMLSpanElement, PillProps>(
  ({ className, tone, ...props }, ref) => (
    <span ref={ref} className={cn(pillVariants({ tone }), className)} {...props} />
  )
);
Pill.displayName = "Pill";
