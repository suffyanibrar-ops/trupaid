"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-tight transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-blue text-white shadow-[0_10px_24px_-14px_rgba(23,43,69,0.42)] hover:bg-brand-blue-hover hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(23,43,69,0.36)]",
        dark: "bg-ink text-on-dark hover:bg-forest hover:-translate-y-0.5",
        secondary:
          "border border-line bg-paper/80 text-heading backdrop-blur hover:border-line hover:bg-white",
        gold: "bg-brand-orange text-deep-navy hover:bg-brand-orange-hover hover:-translate-y-0.5",
        ghost: "text-heading hover:bg-forest/[0.06]",
        outlineInvert:
          "border border-white/25 text-on-dark hover:border-white/60 hover:bg-white/10",
        link: "text-evergreen underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-9 px-4 text-[0.8rem] [&_svg]:size-3.5",
        md: "h-11 px-5 text-sm [&_svg]:size-4",
        lg: "h-12 px-5 text-[0.9rem] sm:h-13 sm:px-7 sm:text-[0.95rem] [&_svg]:size-4.5",
        icon: "size-11 [&_svg]:size-4.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  onPointerMove,
  onPointerLeave,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const osReduced = useReducedMotion();
  const preferenceReduced = useReducedMotionPref();

  const handlePointerMove: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerMove?.(event);
    if (osReduced || preferenceReduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--cursor-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--cursor-y", `${event.clientY - rect.top}px`);
    event.currentTarget.dataset.cursorActive = "true";
  };

  const handlePointerLeave: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerLeave?.(event);
    delete event.currentTarget.dataset.cursorActive;
  };

  return (
    <Comp
      data-cursor-button="true"
      className={cn(buttonVariants({ variant, size }), className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    />
  );
}
