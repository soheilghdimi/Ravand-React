import { useEffect, useState } from "react";
import { Boxes } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import { useProductsQuery } from "@/features/products/products-api";
import { formatNumber } from "@/lib/format";
const PAGE_SIZE = 8;
function InventoryContent() {
  const query = useProductsQuery();
  const products = query.data ?? [];
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [products.length]);
  const pageItems = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  if (query.isPending) return <PageSkeleton />;
  if (query.isError)
    return (
      <QueryError
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  return (
    <>
      <PageHeading
        title="موجودی انبار"
        description="نمای موجودی فعلی و هشدارهای تأمین"
      />
      <Card>
        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <Boxes size={18} />
            <h2 className="font-bold">وضعیت موجودی</h2>
          </div>
          <div className="space-y-3">
            {pageItems.map((p) => (
              <div
                key={p.id ?? p.sku}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors duration-200 hover:border-[#b8e6e3] hover:bg-[#f1f8f8]"
              >
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {p.sku} · {p.category}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <b>{formatNumber(p.stock)} عدد</b>
                  <Badge
                    tone={
                      !(p.active ?? true)
                        ? "slate"
                        : p.stock <= 2
                          ? "red"
                          : p.stock <= 5
                            ? "amber"
                            : "green"
                    }
                  >
                    {!(p.active ?? true)
                      ? "غیرفعال"
                      : p.stock <= 2
                        ? "بحرانی"
                        : p.stock <= 5
                          ? "نیازمند تأمین"
                          : "مناسب"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          {!products.length ? (
            <p className="py-8 text-center text-slate-400">
              محصولی ثبت نشده است.
            </p>
          ) : null}
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={products.length}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </>
  );
}
export function InventoryPage() {
  return <InventoryContent />;
}
