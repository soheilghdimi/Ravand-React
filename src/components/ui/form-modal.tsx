import { useEffect } from "react";
import { X } from "lucide-react";
type Props = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
};
export function FormModal({
  open,
  title,
  description,
  onClose,
  children,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-100 flex items-end justify-center bg-[#101923]/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-modal-title"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-white/70 bg-white shadow-[0_24px_80px_rgba(13,27,42,0.25)] sm:max-w-xl sm:rounded-3xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div>
            <h2
              id="form-modal-title"
              className="text-base font-bold text-foreground"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-xs leading-6 text-[#718096]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-[#718096] transition hover:bg-[#f2f5f7]"
          >
            <X size={18} />
          </button>
        </header>
        <div className="p-5 sm:p-6">{children}</div>
      </section>
    </div>
  );
}
