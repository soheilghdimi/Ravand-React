import { Menu } from "lucide-react";
import { BackupRestore } from "@/features/data-backup/backup-restore";

type Props = {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  children: React.ReactNode;
};

function Header({ setOpen, children }: Props) {
  return (
    <div className="lg:pr-64">
      <header className="sticky top-0 z-20 flex h-18 items-center justify-between border-b border-border bg-white/90 px-4 backdrop-blur sm:px-7">
        <div className="flex items-center gap-3">
          <button
            aria-label="باز کردن منو"
            onClick={() => setOpen(true)}
            className="rounded-xl p-2 hover:bg-[#edf2f5] lg:hidden"
          >
            <Menu size={20} />
          </button>
          <div>
            <p className="text-xs text-slate-400">فضای کاری / روند</p>
            <p className="mt-1 text-sm font-semibold">مدیریت کسب‌وکار</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <BackupRestore />
          <span className="hidden size-9 items-center justify-center rounded-full bg-primary-soft font-bold text-[#007f80] sm:flex">
            ر
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 pb-24 sm:p-7 lg:pb-8">
        {children}
      </main>
    </div>
  );
}

export default Header;
