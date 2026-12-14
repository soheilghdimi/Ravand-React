
import { Copy, FileText, Pencil, Printer, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { ServiceAnnouncementRecord } from "@/lib/db/records";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

type Props = {
  records: ServiceAnnouncementRecord[];
  loading: boolean;
  search: string;
  onSearch: (value: string) => void;
  onEdit: (record: ServiceAnnouncementRecord) => void;
  onPrint: (record: ServiceAnnouncementRecord) => void;
  onCopy: (record: ServiceAnnouncementRecord) => void;
  onDelete: (record: ServiceAnnouncementRecord) => void;
};

export function AnnouncementList({
  records,
  loading,
  search,
  onSearch,
  onEdit,
  onPrint,
  onCopy,
  onDelete,
}: Props) {
  return (
    <Card>
      <CardContent>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold">سوابق اعلام خدمات</h2>
            <p className="mt-1 text-xs text-slate-400">
              هر اعلام شامل یک عنوان و چند ردیف خدمت است.
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute right-3 top-3 text-slate-400"
            />
            <Input
              aria-label="جست‌وجو"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="جست‌وجوی عنوان یا خدمت..."
              className="pr-9"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-170 text-right text-xs">
            <thead>
              <tr className="border-b text-slate-400">
                <th className="py-3">عنوان</th>
                <th>تعداد خدمات</th>
                <th>مجموع</th>
                <th>تاریخ ثبت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-[#edf1f3]">
                  <td className="py-4 font-semibold">{record.title}</td>
                  <td>{formatNumber(record.items.length)} مورد</td>
                  <td className="font-semibold">
                    {formatCurrency(record.total)}
                  </td>
                  <td>{formatDate(record.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="ویرایش"
                        onClick={() => onEdit(record)}
                      >
                        <Pencil size={15} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="چاپ"
                        title="چاپ"
                        onClick={() => onPrint(record)}
                      >
                        <Printer size={15} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="کپی متن برای ارسال"
                        title="کپی برای واتساپ و پیامک"
                        onClick={() => onCopy(record)}
                      >
                        <Copy size={15} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="حذف"
                        onClick={() => onDelete(record)}
                      >
                        <Trash2 size={15} className="text-rose-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading ? (
            <div
              role="status"
              className="space-y-3 py-6"
              aria-label="در حال بارگذاری سوابق"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : !records.length ? (
            <div className="py-12 text-center text-slate-400">
              <FileText size={28} className="mx-auto mb-2 opacity-40" />
              <p>موردی پیدا نشد.</p>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
