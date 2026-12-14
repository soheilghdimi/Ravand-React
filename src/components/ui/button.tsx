import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md" | "icon";
const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--primary)] text-white shadow-[0_5px_14px_rgba(0,166,166,0.18)] hover:bg-[var(--primary-strong)]",
  secondary:
    "bg-[var(--surface-soft)] text-[var(--foreground)] hover:bg-[#e8eef1]",
  ghost: "bg-transparent text-[#526575] hover:bg-[var(--surface-soft)]",
  outline:
    "border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-soft)]",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  icon: "size-10 p-0",
};
export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
