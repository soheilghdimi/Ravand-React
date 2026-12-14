import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/db/database";
import { seedDatabase } from "@/lib/db/seed";
import type { ProductRecord } from "@/lib/db/records";
import type { ProductFormValues } from "@/features/products/product-schema";
export const productKeys = { all: ["products"] as const };
export function useProductsQuery() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: async () => {
      await seedDatabase();
      return db.products.orderBy("updatedAt").reverse().toArray();
    },
  });
}
export function useCreateProductMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const now = new Date().toISOString();
      const record: ProductRecord = { ...values, active: values.active ?? true, createdAt: now, updatedAt: now };
      const id = await db.products.add(record);
      return { ...record, id };
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: productKeys.all }); },
  });
}
export function useUpdateProductMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: number; values: ProductFormValues }) => {
      await db.products.update(id, { ...values, active: values.active ?? true, updatedAt: new Date().toISOString() });
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: productKeys.all }); },
  });
}
export function useDeleteProductMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const linked = await db.invoices.filter((invoice) => (invoice.items ?? []).some((item) => item.productId === id)).count();
      if (linked) throw new Error("این محصول در فاکتورهای ثبت‌شده استفاده شده و قابل حذف نیست؛ آن را غیرفعال کنید.");
      await db.products.delete(id);
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: productKeys.all }); },
  });
}
