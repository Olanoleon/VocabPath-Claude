import { type HTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const cardVariants = cva("rounded-3xl border bg-white shadow-sm", {
  variants: {
    tone: {
      default: "border-gray-100",
      active: "border-2 border-primary-500",
      done: "border-primary-200 bg-primary-50/10",
      locked: "border-gray-200",
    },
    padding: {
      default: "p-4",
      sm: "p-3",
      none: "p-0",
    },
  },
  defaultVariants: {
    tone: "default",
    padding: "default",
  },
});

interface CardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone, padding, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ tone, padding }), className)}
      {...props}
    />
  )
);
Card.displayName = "Card";
