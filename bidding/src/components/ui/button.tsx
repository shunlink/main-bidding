import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:brightness-110 hover:shadow-md",
        primary:
          "bg-primary text-primary-foreground shadow-sm hover:brightness-110 hover:shadow-md",
        brand:
          "bg-[linear-gradient(110deg,var(--brand),var(--brand-2))] text-brand-foreground shadow-[0_8px_24px_-8px_var(--brand)] hover:shadow-[0_10px_30px_-6px_var(--brand)] hover:brightness-110",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:brightness-110",
        outline:
          "border border-input bg-card/60 text-foreground shadow-sm backdrop-blur hover:border-brand/50 hover:bg-accent",
        secondary:
          "border border-border bg-secondary text-secondary-foreground hover:brightness-105",
        ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
        success:
          "bg-success text-white shadow-sm hover:brightness-110 [.persona-vendor_&]:text-black",
        link: "text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-[15px]",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const resolvedVariant = variant === "primary" ? "default" : variant;
  return (
    <Comp
      className={cn(buttonVariants({ variant: resolvedVariant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
