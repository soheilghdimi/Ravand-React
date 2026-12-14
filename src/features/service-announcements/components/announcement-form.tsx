
import { Plus, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormModal } from "@/components/ui/form-modal";
import type { ServiceAnnouncementItem } from "@/lib/db/records";
import { formatCurrency, formatNumber } from "@/lib/format";

type Props = {
  open: boolean;
  editing: boolean;
  title: string;
  items: ServiceAnnouncementItem[];
  total: number;
  busy: boolean;
  message: string;
  onClose: () => void;
  onTitleChange: (value: string) => void;
  onItemChange: (id: string, patch: Partial<ServiceAnnouncementItem>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onSave: () => void;
};

export function AnnouncementForm({
  open,
  editing,
  title,
  items,
  total,
  busy,
  message,
  onClose,
  onTitleChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onSave,
}: Props) {
  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={editing ? "ویرایش اعلام خدمات" : "ثبت اعلام خدمات"}
      description="عنوان و فهرست خدمات را بررسی کنید؛ مبلغ کل خودکار محاسبه می‌شود."
    >
      <div className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium">عنوان اعلام خدمات</span>
          <Input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="مثلاً خدمات تعمیرات روز جاری"
          />
        </label>

        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">فهرست خدمات</h3>
          <Button size="sm" variant="outline" onClick={onAddItem}>
            <Plus size={14} /> افزودن ردیف
          </Button>
        </div>

        <div className="max-h-[48vh] space-y-3 overflow-y-auto">
          {items.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-border p-3">
              <div className="mb-3 flex items-center justify-between">
                <b className="text-xs">خدمت {formatNumber(index + 1)}</b>
                <button
                  type="button"
                  aria-label="حذف ردیف"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-rose-600"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="col-span-2 space-y-1">
                  <span className="text-[11px]">عنوان خدمت</span>
                  <Input
                    value={item.serviceName}
                    onChange={(event) =>
                      onItemChange(item.id, { serviceName: event.target.value })
                    }
                    placeholder="مثلاً تعمیر قالب"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px]">نام مشتری (اختیاری)</span>
                  <Input
                    value={item.recipientName}
                    onChange={(event) =>
                      onItemChange(item.id, {
                        recipientName: event.target.value,
                      })
                    }
                    placeholder="آقای احمدی"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px]">تعداد</span>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) =>
                      onItemChange(item.id, {
                        quantity: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <label className="col-span-2 space-y-1">
                  <span className="text-[11px]">مبلغ واحد (تومان)</span>
                  <Input
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(event) =>
                      onItemChange(item.id, {
                        unitPrice: Number(event.target.value),
                      })
                    }
                  />
                </label>
              </div>
              <p className="mt-2 text-left text-xs text-slate-500">
                جمع ردیف:{" "}
                <b>{formatCurrency(item.quantity * item.unitPrice)}</b>
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl bg-[var(--primary-soft)] p-4">
          <span className="text-sm font-semibold">مجموع نهایی</span>
          <strong className="text-lg text-[var(--primary-strong)]">
            {formatCurrency(total)}
          </strong>
        </div>
        {message ? (
          <p role="alert" className="text-xs text-rose-600">
            {message}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            انصراف
          </Button>
          <Button onClick={onSave} disabled={busy}>
            <Save size={15} />
            {busy ? "در حال ذخیره..." : "ثبت اعلام خدمات"}
          </Button>
        </div>
      </div>
    </FormModal>
  );
}
