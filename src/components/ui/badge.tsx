import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
type Tone = "green" | "amber" | "red" | "slate";
const tones: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-rose-50 text-rose-700",
  slate: "bg-[#edf2f5] text-[#526575]",
};
export function Badge({
  tone = "slate",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
