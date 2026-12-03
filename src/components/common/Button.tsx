import React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "ivory";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#4a3027] text-[#f8f3ea] border border-[#4a3027] hover:bg-[#37221b] hover:border-[#37221b]",
  secondary:
    "bg-[#c7855a] text-[#f8f3ea] border border-[#c7855a] hover:bg-[#b57348] hover:border-[#b57348]",
  outline:
    "bg-transparent text-[#4a3027] border border-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea]",
  ivory:
    "bg-[#f8f3ea] text-[#29221f] border border-[#f8f3ea] hover:bg-[#efe5d8] hover:border-[#efe5d8]",
  ghost:
    "bg-transparent text-[#4a3027] border border-transparent hover:bg-[#efe5d8]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs tracking-[0.12em]",
  md: "px-6 py-3 text-xs tracking-[0.14em]",
  lg: "px-8 py-4 text-xs tracking-[0.16em]",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  fullWidth = false,
  className,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 font-medium uppercase transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7855a] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
