import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Users, Search } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { FormModal } from "@/components/ui/form-modal";
import { Pagination } from "@/components/ui/pagination";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import {
  useCreateCustomerMutation,
  useCustomersQuery,
  useDeleteCustomerMutation,
  useUpdateCustomerMutation,
  type CustomerFormValues,
} from "@/features/customers/customers-api";
import { useInvoicesQuery } from "@/features/invoices/invoices-api";
import type { CustomerRecord } from "@/lib/db/records";
import { formatCurrency, formatNumber } from "@/lib/format";
const empty: CustomerFormValues = {
  name: "",
  phone: "",
  address: "",
  notes: "",
};
const PAGE_SIZE = 8;
export function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRecord | null>(null);
  const [values, setValues] = useState<CustomerFormValues>(empty);
  const [error, setError] = useState("");
  const query = useCustomersQuery();
  const invoicesQuery = useInvoicesQuery();
  const create = useCreateCustomerMutation();
  const update = useUpdateCustomerMutation();
  const remove = useDeleteCustomerMutation();
  const customers = useMemo(
    () =>
      (query.data ?? []).filter((c) =>
        `${c.name} ${c.phone} ${c.address}`
          .toLocaleLowerCase("fa")
          .includes(search.toLocaleLowerCase("fa")),
      ),
    [query.data, search],
  );
  const invoiceStatsByCustomer = useMemo(() => {
    const stats = new Map<number, { count: number; total: number }>();
    for (const invoice of invoicesQuery.data ?? []) {
      if (invoice.customerId === undefined) continue;
      const current = stats.get(invoice.customerId) ?? { count: 0, total: 0 };
      current.count += 1;
      current.total += invoice.amount;
      stats.set(invoice.customerId, current);
    }
    return stats;
  }, [invoicesQuery.data]);
  useEffect(() => setPage(1), [search]);
  const pageItems = customers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function openCreate() {
    setEditing(null);
    setValues(empty);
    setError("");
    setOpen(true);
  }
  function openEdit(c: CustomerRecord) {
    setEditing(c);
    setValues({
      name: c.name,
      phone: c.phone,
      address: c.address,
      notes: c.notes,
    });
    setError("");
    setOpen(true);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (values.name.trim().length < 2) {
      setError("نام مشتری را حداقل با دو حرف وارد کنید.");
      return;
    }
    try {
      if (editing?.id) await update.mutateAsync({ id: editing.id, values });
      else await create.mutateAsync(values);
      setOpen(false);
    } catch {
      setError("ذخیره مشتری انجام نشد.");
    }
  }
  async function deleteCustomer(c: CustomerRecord) {
    if (!c.id || !window.confirm(`مشتری «${c.name}» حذف شود؟`)) return;
    try {
      await remove.mutateAsync(c.id);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "حذف مشتری انجام نشد.");
    }
  }
  if (query.isPending || invoicesQuery.isPending) return <PageSkeleton />;
  if (query.isError || invoicesQuery.isError)
    return (
      <QueryError
        onRetry={() => {
          void Promise.all([query.refetch(), invoicesQuery.refetch()]);
        }}
      />
    );
  return (
    <>
      <PageHeading
        title="مشتریان"
        description="مدیریت اطلاعات مشتریان و ارتباط آن‌ها با فاکتورها"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> مشتری جدید
          </Button>
        }
      />
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "ویرایش مشتری" : "ثبت مشتری جدید"}
        description="اطلاعات تماس و مشخصات مشتری را وارد کنید."
      >
        <form onSubmit={submit} className="space-y-4">
          {(
            [
              {
                key: "name",
                label: "نام و نام خانوادگی",
                placeholder: "نام مشتری",
                required: true,
              },
              {
                key: "phone",
                label: "شماره تماس",
                placeholder: "09...",
                required: false,
              },
              {
                key: "address",
                label: "آدرس",
                placeholder: "آدرس مشتری",
                required: false,
              },
              {
                key: "notes",
                label: "توضیحات",
                placeholder: "یادداشت‌های تکمیلی",
                required: false,
              },
            ] as const
          ).map((f) => (
            <label key={f.key} className="block space-y-1.5">
              <span className="text-xs font-medium">{f.label}</span>
              <Input
                value={values[f.key]}
                required={f.required}
                placeholder={f.placeholder}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [f.key]: e.target.value }))
                }
              />
            </label>
          ))}
          {error ? (
            <p role="alert" className="text-xs text-rose-600">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              انصراف
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              ذخیره مشتری
            </Button>
          </div>
        </form>
      </FormModal>
      <Card>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">فهرست مشتریان</h2>
              <p className="mt-1 text-xs text-slate-400">
                {formatNumber(customers.length)} مشتری
              </p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute right-3 top-3 text-slate-400"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی نام یا شماره..."
                className="pr-9"
              />
            </div>
          </div>
          {error && !open ? (
            <p role="alert" className="mb-3 text-xs text-rose-600">
              {error}
            </p>
          ) : null}
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-right text-xs">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-3">مشتری</th>
                  <th>شماره تماس</th>
                  <th>تعداد فاکتور</th>
                  <th>مجموع فاکتورها</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-[#edf1f3] transition-colors duration-200 hover:bg-[#f1f8f8]"
                  >
                    <td className="py-4 font-semibold">{c.name}</td>
                    <td dir="ltr" className="text-right">
                      {c.phone || "—"}
                    </td>
                    <td>
                      {formatNumber(
                        invoiceStatsByCustomer.get(c.id ?? -1)?.count ?? 0,
                      )}
                    </td>
                    <td>
                      {formatCurrency(
                        invoiceStatsByCustomer.get(c.id ?? -1)?.total ?? 0,
                      )}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="ویرایش مشتری"
                          onClick={() => openEdit(c)}
                        >
                          <Pencil size={15} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="حذف مشتری"
                          onClick={() => void deleteCustomer(c)}
                        >
                          <Trash2 size={15} className="text-rose-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!customers.length ? (
              <div className="py-10 text-center text-slate-400">
                <Users className="mx-auto mb-3" size={28} />
                مشتری‌ای برای نمایش وجود ندارد.
              </div>
            ) : null}
          </div>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={customers.length}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </>
  );
}
