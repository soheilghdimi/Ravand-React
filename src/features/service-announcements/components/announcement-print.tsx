
import { Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ServiceAnnouncementRecord } from "@/lib/db/records";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export type AnnouncementPrintSize = "a4" | "a5" | "thermal58" | "thermal80";

type Props = {
  record: ServiceAnnouncementRecord;
  size: AnnouncementPrintSize;
  onSizeChange: (size: AnnouncementPrintSize) => void;
  onClose: () => void;
};

const sizes: { value: AnnouncementPrintSize; label: string }[] = [
  { value: "a4", label: "A4" },
  { value: "a5", label: "A5" },
  { value: "thermal58", label: "حرارتی ۵۸ میلی‌متر" },
  { value: "thermal80", label: "حرارتی ۸۰ میلی‌متر" },
];

export function AnnouncementPrint({
  record,
  size,
  onSizeChange,
  onClose,
}: Props) {
  return (
    <div className="fixed inset-0 z-110 overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-print-title"
        className="mx-auto max-w-4xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
      >
        <h2 id="announcement-print-title" className="sr-only">
          پیش‌نمایش چاپ اعلام خدمات
        </h2>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div>
            <h2 className="font-bold">پیش‌نمایش چاپ اعلام خدمات</h2>
            <p className="mt-1 text-xs text-slate-500">
              اندازه کاغذ را متناسب با چاپگر انتخاب کنید.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label
              className="text-xs text-slate-600"
              htmlFor="announcement-print-size"
            >
              اندازه چاپ
            </label>
            <select
              id="announcement-print-size"
              value={size}
              onChange={(event) =>
                onSizeChange(event.target.value as AnnouncementPrintSize)
              }
              className="h-10 rounded-xl border border-border bg-white px-3 text-xs"
            >
              {sizes.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button
              onClick={() => {
                window.addEventListener("afterprint", onClose, { once: true });
                window.print();
              }}
            >
              <Printer size={15} /> چاپ
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              aria-label="بستن پیش‌نمایش"
            >
              <X size={15} /> بستن
            </Button>
          </div>
        </div>

        <div
          id="service-announcement-print"
          data-print-size={size}
          dir="rtl"
          className="mx-auto max-w-3xl bg-white p-4 text-slate-900"
        >
          <div className="mb-6 text-center">
            <h1 className="text-xl font-bold">اعلام خدمات</h1>
            <h2 className="mt-2 text-base">{record.title}</h2>
            <p className="mt-2 text-xs">
              تاریخ: {formatDate(record.createdAt)}
            </p>
          </div>
          {size === "thermal58" || size === "thermal80" ? null : (
            <table className="w-full border-collapse text-right text-sm">
              <thead>
                <tr>
                  <th>ردیف</th>
                  <th>شرح خدمت</th>
                  <th>مشتری</th>
                  <th>تعداد</th>
                  <th>مبلغ واحد</th>
                  <th>جمع</th>
                </tr>
              </thead>
              <tbody>
                {record.items.map((item, index) => (
                  <tr key={item.id}>
                    <td>{formatNumber(index + 1)}</td>
                    <td>{item.serviceName}</td>
                    <td>{item.recipientName || "—"}</td>
                    <td>{formatNumber(item.quantity)}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td>{formatCurrency(item.quantity * item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={5}>مجموع نهایی</th>
                  <th>{formatCurrency(record.total)}</th>
                </tr>
              </tfoot>
            </table>
          )}
          {size === "thermal58" || size === "thermal80" ? (
            <div className="mt-3 space-y-3">
              {record.items.map((item, index) => (
                <div
                  key={item.id}
                  className="border-b border-dashed border-slate-400 pb-2"
                >
                  <p className="font-bold">
                    {formatNumber(index + 1)}. {item.serviceName}
                  </p>
                  {item.recipientName ? (
                    <p className="mt-1">مشتری: {item.recipientName}</p>
                  ) : null}
                  <p className="mt-1">
                    {formatNumber(item.quantity)} ×{" "}
                    {formatCurrency(item.unitPrice)}
                  </p>
                  <p className="font-bold">
                    جمع: {formatCurrency(item.quantity * item.unitPrice)}
                  </p>
                </div>
              ))}
              <div className="flex justify-between border-t-2 border-slate-800 pt-2 font-bold">
                <span>مجموع نهایی</span>
                <span>{formatCurrency(record.total)}</span>
              </div>
            </div>
          ) : null}
          <p className="mt-8 text-center text-xs">روند | مدیریت کسب‌وکار</p>
        </div>
      </div>
    </div>
  );
}
