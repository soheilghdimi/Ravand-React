import { PageHeading } from "@/components/ui/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import { useInvoicesQuery } from "@/features/invoices/invoices-api";
import { useProductsQuery } from "@/features/products/products-api";
import { formatCurrency, formatNumber } from "@/lib/format";
function ReportsContent() {
  const iq = useInvoicesQuery();
  const pq = useProductsQuery();
  if (iq.isPending || pq.isPending) return <PageSkeleton />;
  if (iq.isError || pq.isError)
    return (
      <QueryError
        onRetry={() => {
          void Promise.all([iq.refetch(), pq.refetch()]);
        }}
      />
    );
  const invoices = iq.data ?? [];
  const products = pq.data ?? [];
  const paid = invoices.filter((x) => x.status === "paid");
  const unpaid = invoices.filter((x) => x.status === "unpaid");
  const stats = [
    {
      label: "فروش پرداخت‌شده",
      value: formatCurrency(paid.reduce((s, x) => s + x.amount, 0)),
      detail: `${formatNumber(paid.length)} فاکتور`,
    },
    {
      label: "مطالبات پرداخت‌نشده",
      value: formatCurrency(unpaid.reduce((s, x) => s + x.amount, 0)),
      detail: `${formatNumber(unpaid.length)} فاکتور`,
    },
    {
      label: "محصولات کم‌موجود",
      value: formatNumber(products.filter((x) => x.stock <= 5).length),
      detail: "موجودی ۵ عدد یا کمتر",
    },
  ];
  return (
    <>
      <PageHeading
        title="گزارش‌ها"
        description="نمای خلاصه از فروش و وضعیت کالاها"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent>
              <p className="text-xs text-[#647585]">{s.label}</p>
              <p className="mt-3 text-xl font-bold">{s.value}</p>
              <p className="mt-2 text-xs text-slate-400">{s.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs leading-6 text-slate-400">
        این گزارش نمونه است؛ هزینه‌ها، سود، مالیات و دوره زمانی هنوز در محاسبات
        لحاظ نشده‌اند.
      </p>
    </>
  );
}
export function ReportsPage() {
  return <ReportsContent />;
}
