import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Boxes,
  FileText,
  Package,
  Plus,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeading } from "@/components/ui/page-heading";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import { useInvoicesQuery } from "@/features/invoices/invoices-api";
import { useProductsQuery } from "@/features/products/products-api";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export function DashboardPage() {
  const pq = useProductsQuery();
  const iq = useInvoicesQuery();
  if (pq.isPending || iq.isPending) return <PageSkeleton />;
  if (pq.isError || iq.isError)
    return (
      <QueryError
        onRetry={() => {
          void Promise.all([pq.refetch(), iq.refetch()]);
        }}
      />
    );
  const products = pq.data ?? [];
  const invoices = iq.data ?? [];
  const revenue = invoices
    .filter((x) => x.status === "paid")
    .reduce((s, x) => s + x.amount, 0);

  const stats = [
    { label: "فروش پرداخت‌شده", value: formatCurrency(revenue), icon: Wallet },
    {
      label: "تعداد فاکتورها",
      value: formatNumber(invoices.length),
      icon: FileText,
    },
    { label: "محصولات", value: formatNumber(products.length), icon: Package },
    {
      label: "موجودی کم",
      value: formatNumber(products.filter((x) => x.stock <= 5).length),
      icon: Activity,
    },
  ];
  return (
    <>
      <PageHeading
        title="داشبورد"
        description="نمای کلی وضعیت کسب‌وکار شما"
        action={
          <Link to="/invoices">
            <Button>
              <Plus size={16} /> ثبت فاکتور
            </Button>
          </Link>
        }
      />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-xs text-[#647585]">{label}</p>
                <p className="mt-3 text-lg font-bold">{value}</p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon size={19} />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>آخرین فاکتورها</CardTitle>
              <p className="mt-1 text-xs text-slate-400">
                آخرین فعالیت‌های ثبت‌شده
              </p>
            </div>
            <Link
              to="/invoices"
              className="flex items-center gap-1 text-xs text-emerald-800"
            >
              مشاهده همه <ArrowLeft size={14} />
            </Link>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-120 text-right text-xs">
                <thead>
                  <tr className="border-b text-slate-400">
                    <th className="py-3">شماره</th>
                    <th>مشتری</th>
                    <th>تاریخ</th>
                    <th>مبلغ</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 5).map((x) => (
                    <tr
                      key={x.id ?? x.invoiceNumber}
                      className="border-b border-[#edf1f3] transition-colors duration-200 hover:bg-[#f1f8f8]"
                    >
                      <td className="py-4 font-semibold">{x.invoiceNumber}</td>
                      <td>{x.customerName}</td>
                      <td>{formatDate(x.createdAt)}</td>
                      <td>{formatCurrency(x.amount)}</td>
                      <td>
                        <Badge
                          tone={
                            x.status === "paid"
                              ? "green"
                              : x.status === "unpaid"
                                ? "amber"
                                : "slate"
                          }
                        >
                          {x.status === "paid"
                            ? "پرداخت‌شده"
                            : x.status === "unpaid"
                              ? "پرداخت‌نشده"
                              : "پیش‌نویس"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!invoices.length ? (
              <p className="py-8 text-center text-slate-400">
                هنوز فاکتوری ثبت نشده است.
              </p>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>هشدار موجودی</CardTitle>
              <p className="mt-1 text-xs text-slate-400">
                محصولات با موجودی ۵ عدد یا کمتر
              </p>
            </div>
            <Boxes className="text-amber-600" size={18} />
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {products
              .filter((x) => x.stock <= 5)
              .map((x) => (
                <div
                  key={x.id ?? x.sku}
                  className="flex items-center justify-between rounded-xl bg-muted p-3 transition-colors duration-200 hover:bg-[#eaf5f4]"
                >
                  <div>
                    <p className="text-xs font-semibold">{x.name}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{x.sku}</p>
                  </div>
                  <Badge tone={x.stock <= 2 ? "red" : "amber"}>
                    {formatNumber(x.stock)} عدد
                  </Badge>
                </div>
              ))}
            <Link
              to="/inventory"
              className="flex items-center gap-2 pt-2 text-xs font-semibold text-emerald-800"
            >
              مشاهده انبار <ArrowLeft size={14} />
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
