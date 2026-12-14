import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  FileText,
  Pencil,
  Trash2,
  UserPlus,
  Minus,
  ExternalLink,
} from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { FormModal } from "@/components/ui/form-modal";
import { Pagination } from "@/components/ui/pagination";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import {
  useCreateInvoiceMutation,
  useDeleteInvoiceMutation,
  useInvoicesQuery,
  useUpdateInvoiceMutation,
  useUpdateInvoiceStatusMutation,
  type InvoiceValues,
} from "@/features/invoices/invoices-api";
import { useCustomersQuery } from "@/features/customers/customers-api";
import { useProductsQuery } from "@/features/products/products-api";
import type {
  InvoiceItemRecord,
  InvoiceRecord,
  InvoiceStatus,
} from "@/lib/db/records";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
const PAGE_SIZE = 8;
const statusLabel: Record<InvoiceStatus, string> = {
  draft: "پیش‌نویس",
  paid: "پرداخت‌شده",
  unpaid: "پرداخت‌نشده",
};
type DraftItem = { productId: string; quantity: number; unitPrice: number };
export function InvoicesPage() {
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<InvoiceRecord | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"all" | InvoiceStatus>(
    "all",
  );
  const [customerId, setCustomerId] = useState("");
  const [legacyName, setLegacyName] = useState("");
  const [lines, setLines] = useState<DraftItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState("");
  const query = useInvoicesQuery();
  const customersQuery = useCustomersQuery();
  const productsQuery = useProductsQuery();
  const create = useCreateInvoiceMutation();
  const update = useUpdateInvoiceMutation();
  const updateStatus = useUpdateInvoiceStatusMutation();
  const remove = useDeleteInvoiceMutation();
  const invoices = useMemo(
    () =>
      (query.data ?? []).filter(
        (x) => statusFilter === "all" || x.status === statusFilter,
      ),
    [query.data, statusFilter],
  );
  useEffect(() => setPage(1), [statusFilter]);
  const pageItems = invoices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const products = productsQuery.data ?? [];
  const customers = customersQuery.data ?? [];
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);
  const total = Math.max(0, subtotal - Math.max(0, discount));
  function openCreate() {
    setEditing(null);
    setCustomerId("");
    setLegacyName("");
    setLines([]);
    setDiscount(0);
    setError("");
    setShow(true);
  }
  function openEdit(x: InvoiceRecord) {
    setEditing(x);
    setCustomerId(x.customerId ? String(x.customerId) : "");
    setLegacyName(x.customerName);
    setLines(
      (x.items ?? []).map((i) => ({
        productId: String(i.productId),
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    );
    setDiscount(x.discount ?? 0);
    setError("");
    setShow(true);
  }
  function addLine() {
    const p = products.find((p) => p.active && p.stock > 0);
    if (p)
      setLines((v) => [
        ...v,
        { productId: String(p.id), quantity: 1, unitPrice: p.price },
      ]);
  }
  function updateLine(index: number, patch: Partial<DraftItem>) {
    setLines((v) => v.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const selected = customers.find((c) => String(c.id) === customerId);
    if (!selected && !legacyName.trim()) {
      setError("یک مشتری انتخاب کنید یا نام مشتری را وارد کنید.");
      return;
    }
    if (!lines.length) {
      setError("حداقل یک محصول به فاکتور اضافه کنید.");
      return;
    }
    const items: InvoiceItemRecord[] = lines.map((l) => {
      const p = products.find((p) => String(p.id) === l.productId);
      return {
        productId: Number(l.productId),
        productName: p?.name ?? "محصول حذف‌شده",
        sku: p?.sku ?? "",
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        lineTotal: l.quantity * l.unitPrice,
      };
    });
    if (
      items.some(
        (i) =>
          !Number.isInteger(i.quantity) ||
          i.quantity < 1 ||
          !Number.isFinite(i.unitPrice) ||
          i.unitPrice < 0,
      )
    ) {
      setError("تعداد و قیمت محصولات را بررسی کنید.");
      return;
    }
    const values: InvoiceValues = {
      customerId: selected?.id,
      customerName: selected?.name ?? legacyName.trim(),
      description: items.map((i) => i.productName).join("، "),
      amount: total,
      discount: Math.max(0, discount),
      items,
    };
    try {
      if (editing?.id) await update.mutateAsync({ id: editing.id, values });
      else await create.mutateAsync(values);
      setShow(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره فاکتور انجام نشد.");
    }
  }
  async function deleteInvoice(x: InvoiceRecord) {
    if (
      !x.id ||
      !window.confirm(
        `فاکتور «${x.invoiceNumber}» حذف شود؟ موجودی اقلام آن بازگردانده می‌شود.`,
      )
    )
      return;
    try {
      await remove.mutateAsync(x.id);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "حذف فاکتور انجام نشد.");
    }
  }
  async function changeStatus(id: number, status: InvoiceStatus) {
    await updateStatus.mutateAsync({ id, status });
  }
  const busy = create.isPending || update.isPending;
  if (query.isPending || customersQuery.isPending || productsQuery.isPending)
    return <PageSkeleton />;
  if (query.isError || customersQuery.isError || productsQuery.isError)
    return (
      <QueryError
        onRetry={() => {
          void Promise.all([
            query.refetch(),
            customersQuery.refetch(),
            productsQuery.refetch(),
          ]);
        }}
      />
    );
  return (
    <>
      <PageHeading
        title="فاکتورها"
        description="ثبت فاکتور با انتخاب مشتری و اقلام محصول"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> فاکتور جدید
          </Button>
        }
      />
      <FormModal
        open={show}
        onClose={() => setShow(false)}
        title={editing ? "ویرایش فاکتور" : "ثبت فاکتور جدید"}
        description="مشتری و محصولات فاکتور را مشخص کنید."
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-end gap-2">
            <label className="flex-1 space-y-1.5">
              <span className="text-xs font-medium">مشتری</span>
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  setLegacyName("");
                }}
                className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
              >
                <option value="">انتخاب مشتری ثبت‌شده...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.phone ? ` — ${c.phone}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <Link
              to="/customers"
              className="mb-0.5 inline-flex h-11 items-center gap-1 rounded-xl border border-border px-3 text-xs"
            >
              <UserPlus size={15} /> مشتری جدید <ExternalLink size={12} />
            </Link>
          </div>
          {!customerId ? (
            <label className="block space-y-1.5">
              <span className="text-xs text-slate-500">
                یا نام مشتری را موقت وارد کنید
              </span>
              <Input
                value={legacyName}
                onChange={(e) => setLegacyName(e.target.value)}
                placeholder="نام مشتری"
              />
            </label>
          ) : null}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">اقلام فاکتور</h3>
            <Button type="button" size="sm" variant="outline" onClick={addLine}>
              <Plus size={14} /> افزودن محصول
            </Button>
          </div>
          {!products.length ? (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
              ابتدا از بخش محصولات، کالا ثبت کنید.
            </p>
          ) : null}
          <div className="space-y-3">
            {lines.map((line, index) => {
              const product = products.find(
                (p) => String(p.id) === line.productId,
              );
              return (
                <div
                  key={`${index}-${line.productId}`}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex gap-2">
                    <select
                      value={line.productId}
                      onChange={(e) => {
                        const p = products.find(
                          (p) => String(p.id) === e.target.value,
                        );
                        updateLine(index, {
                          productId: e.target.value,
                          unitPrice: p?.price ?? 0,
                        });
                      }}
                      className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-white px-2 text-xs"
                    >
                      {products
                        .filter((p) => p.active)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — موجودی: {formatNumber(p.stock)}
                          </option>
                        ))}
                    </select>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        setLines((v) => v.filter((_, i) => i !== index))
                      }
                      aria-label="حذف قلم"
                    >
                      <Minus size={15} />
                    </Button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="text-xs text-slate-500">
                      تعداد
                      <Input
                        type="number"
                        min="1"
                        max={product?.stock ?? 999999}
                        value={line.quantity}
                        onChange={(e) =>
                          updateLine(index, {
                            quantity: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label className="text-xs text-slate-500">
                      قیمت واحد (تومان)
                      <Input
                        type="number"
                        min="0"
                        value={line.unitPrice}
                        onChange={(e) =>
                          updateLine(index, {
                            unitPrice: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-left text-xs font-semibold">
                    {formatCurrency(line.quantity * line.unitPrice)}
                  </p>
                </div>
              );
            })}
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs">تخفیف (تومان)</span>
            <Input
              type="number"
              min="0"
              max={subtotal}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </label>
          <div className="rounded-xl bg-muted p-3 text-sm">
            <div className="flex justify-between">
              <span>جمع اقلام</span>
              <b>{formatCurrency(subtotal)}</b>
            </div>
            <div className="mt-2 flex justify-between">
              <span>تخفیف</span>
              <b>{formatCurrency(discount)}</b>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-base">
              <span>مبلغ نهایی</span>
              <b className="text-primary">{formatCurrency(total)}</b>
            </div>
          </div>
          {error ? (
            <p role="alert" className="text-xs text-rose-600">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShow(false)}
            >
              انصراف
            </Button>
            <Button type="submit" disabled={busy || !lines.length}>
              {busy
                ? "در حال ذخیره..."
                : editing
                  ? "ذخیره تغییرات"
                  : "ثبت فاکتور"}
            </Button>
          </div>
        </form>
      </FormModal>
      <Card>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold">
              همه فاکتورها{" "}
              <span className="mr-1 text-xs font-normal text-slate-400">
                ({formatNumber(invoices.length)})
              </span>
            </h2>

            <select
              aria-label="فیلتر وضعیت"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | InvoiceStatus)
              }
              className="h-10 rounded-xl border border-border bg-white px-3 text-xs"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="draft">پیش‌نویس</option>
              <option value="unpaid">پرداخت‌نشده</option>
              <option value="paid">پرداخت‌شده</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-right text-xs">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-3">شماره فاکتور</th>
                  <th>مشتری</th>
                  <th>شرح</th>
                  <th>تاریخ</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((x) => (
                  <tr
                    key={x.id ?? x.invoiceNumber}
                    className="border-b border-[#edf1f3] transition-colors duration-200 hover:bg-[#f1f8f8]"
                  >
                    <td className="py-4 font-semibold">{x.invoiceNumber}</td>
                    <td>{x.customerName}</td>
                    <td>{x.description}</td>
                    <td>{formatDate(x.createdAt)}</td>
                    <td>{formatCurrency(x.amount)}</td>
                    <td>
                      <select
                        aria-label={`وضعیت ${x.invoiceNumber}`}
                        value={x.status}
                        onChange={(e) =>
                          x.id &&
                          void changeStatus(
                            x.id,
                            e.target.value as InvoiceStatus,
                          )
                        }
                        className="rounded-lg border border-border bg-white px-2 py-2 text-xs"
                      >
                        <option value="draft">پیش‌نویس</option>
                        <option value="unpaid">پرداخت‌نشده</option>
                        <option value="paid">پرداخت‌شده</option>
                      </select>
                      <span className="sr-only">{statusLabel[x.status]}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="ویرایش فاکتور"
                          onClick={() => openEdit(x)}
                        >
                          <Pencil size={15} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="حذف فاکتور"
                          onClick={() => void deleteInvoice(x)}
                        >
                          <Trash2 size={15} className="text-rose-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!invoices.length ? (
              <div className="py-10 text-center text-slate-400">
                <FileText className="mx-auto mb-3" size={28} />
                فاکتوری برای نمایش وجود ندارد.
              </div>
            ) : null}
          </div>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={invoices.length}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </>
  );
}
