import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search, Package, Pencil, Trash2, Power } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { FormModal } from "@/components/ui/form-modal";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { QueryError } from "@/components/ui/query-error";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from "@/features/products/products-api";
import {
  productSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/features/products/product-schema";
import type { ProductRecord } from "@/lib/db/records";
import { formatCurrency, formatNumber } from "@/lib/format";

const PAGE_SIZE = 8;
const emptyValues: ProductFormValues = {
  name: "",
  sku: "",
  category: "عمومی",
  price: 0,
  stock: 0,
  active: true,
};

export function ProductsPage() {
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<ProductRecord | null>(null);
  const [page, setPage] = useState(1);
  const query = useProductsQuery();
  const create = useCreateProductMutation();
  const update = useUpdateProductMutation();
  const remove = useDeleteProductMutation();
  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyValues,
  });
  const products = useMemo(
    () =>
      (query.data ?? []).filter((p) =>
        `${p.name} ${p.sku} ${p.category}`
          .toLocaleLowerCase("fa")
          .includes(search.toLocaleLowerCase("fa")),
      ),
    [query.data, search],
  );
  useEffect(() => setPage(1), [search]);
  const pageItems = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function openCreate() {
    setEditing(null);
    form.reset(emptyValues);
    setShow(true);
  }
  function openEdit(product: ProductRecord) {
    setEditing(product);
    form.reset({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      stock: product.stock,
      active: product.active ?? true,
    });
    setShow(true);
  }
  async function submit(values: ProductFormValues) {
    if (editing?.id) await update.mutateAsync({ id: editing.id, values });
    else await create.mutateAsync(values);
    setShow(false);
    setEditing(null);
    form.reset(emptyValues);
  }
  async function deleteProduct(product: ProductRecord) {
    if (
      !product.id ||
      !window.confirm(
        `محصول «${product.name}» حذف شود؟ این عملیات قابل بازگشت نیست.`,
      )
    )
      return;
    try {
      await remove.mutateAsync(product.id);
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "حذف محصول انجام نشد.",
      );
    }
  }
  async function toggleActive(product: ProductRecord) {
    if (!product.id) return;
    await update.mutateAsync({
      id: product.id,
      values: {
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        stock: product.stock,
        active: !(product.active ?? true),
      },
    });
  }
  const busy = create.isPending || update.isPending;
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
        title="محصولات و خدمات"
        description="مدیریت کالاها، خدمات و قیمت‌ها"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> محصول جدید
          </Button>
        }
      />
      <FormModal
        open={show}
        onClose={() => {
          setShow(false);
          setEditing(null);
          form.reset(emptyValues);
        }}
        title={editing ? "ویرایش محصول" : "افزودن محصول یا خدمت"}
        description="اطلاعات محصول را وارد کنید."
      >
        <form
          onSubmit={form.handleSubmit(submit)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {(
            [
              { name: "name", label: "نام محصول", placeholder: "نام محصول" },
              { name: "sku", label: "کد محصول", placeholder: "RV-101" },
              { name: "category", label: "دسته‌بندی", placeholder: "عمومی" },
              {
                name: "price",
                label: "قیمت (تومان)",
                placeholder: "0",
                type: "number",
              },
              {
                name: "stock",
                label: "موجودی",
                placeholder: "0",
                type: "number",
              },
            ] as const
          ).map((field) => (
            <label key={field.name} className="space-y-1.5">
              <span className="text-xs font-medium">{field.label}</span>
              <Input
                type={"type" in field ? field.type : "text"}
                placeholder={field.placeholder}
                {...form.register(field.name)}
              />
              <span className="text-xs text-rose-600">
                {form.formState.errors[field.name]?.message}
              </span>
            </label>
          ))}
          <label className="flex items-center gap-2 text-xs sm:col-span-2">
            <input type="checkbox" {...form.register("active")} /> محصول فعال
            باشد
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShow(false);
                setEditing(null);
                form.reset(emptyValues);
              }}
            >
              انصراف
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? "در حال ذخیره..."
                : editing
                  ? "ذخیره تغییرات"
                  : "ذخیره محصول"}
            </Button>
          </div>
        </form>
        {create.isError || update.isError ? (
          <p role="alert" className="mt-3 text-xs text-rose-600">
            ذخیره محصول انجام نشد.
          </p>
        ) : null}
      </FormModal>
      <Card>
        <CardContent>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold">فهرست محصولات</h2>
              <p className="mt-1 text-xs text-slate-400">
                {formatNumber(products.length)} مورد
              </p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute right-3 top-3 text-slate-400"
              />
              <Input
                aria-label="جست‌وجوی محصول"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی نام یا کد..."
                className="pr-9"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-right text-xs">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-3">محصول</th>
                  <th>دسته‌بندی</th>
                  <th>قیمت</th>
                  <th>موجودی</th>
                  <th>وضعیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((p) => (
                  <tr
                    key={p.id ?? p.sku}
                    className="border-b border-[#edf1f3] transition-colors duration-200 hover:bg-[#f1f8f8]"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-muted">
                          <Package size={17} />
                        </span>
                        <span>
                          <b className="block">{p.name}</b>
                          <small className="mt-1 block text-slate-400">
                            {p.sku}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>{formatCurrency(p.price)}</td>
                    <td>{formatNumber(p.stock)}</td>
                    <td>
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
                              ? "رو به اتمام"
                              : "فعال"}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="ویرایش"
                          onClick={() => openEdit(p)}
                        >
                          <Pencil size={15} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="تغییر وضعیت"
                          onClick={() => void toggleActive(p)}
                        >
                          <Power size={15} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="حذف"
                          onClick={() => void deleteProduct(p)}
                        >
                          <Trash2 size={15} className="text-rose-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!products.length ? (
              <p className="py-8 text-center text-slate-400">
                محصولی پیدا نشد.
              </p>
            ) : null}
          </div>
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
