import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/db/database";
import { seedDatabase } from "@/lib/db/seed";
import type { InvoiceRecord, InvoiceStatus, InvoiceItemRecord } from "@/lib/db/records";
import type { InvoiceFormValues } from "@/features/invoices/invoice-schema";
export type InvoiceValues = InvoiceFormValues & { customerId?: number; items: InvoiceItemRecord[]; discount: number };
export const invoiceKeys = { all: ["invoices"] as const };
async function applyStock(items: InvoiceItemRecord[], direction: 1 | -1) {
  for (const item of items) {
    const product = await db.products.get(item.productId);
    if (!product) throw new Error(`محصول «${item.productName}» دیگر وجود ندارد.`);
    const next = product.stock + direction * item.quantity;
    if (next < 0) throw new Error(`موجودی محصول «${product.name}» کافی نیست.`);
    await db.products.update(item.productId, { stock: next, updatedAt: new Date().toISOString() });
  }
}
export function useInvoicesQuery() {
  return useQuery({ queryKey: invoiceKeys.all, queryFn: async () => { await seedDatabase(); return db.invoices.orderBy("createdAt").reverse().toArray(); } });
}
export function useCreateInvoiceMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (values: InvoiceValues) => db.transaction("rw", db.invoices, db.products, async () => {
      await applyStock(values.items, -1);
      const now = new Date();
      const record: InvoiceRecord = {
        ...values,
        invoiceNumber: `RV-${now.getFullYear()}-${now.getTime().toString().slice(-6)}`,
        status: "draft",
        createdAt: now.toISOString(),
      };
      const id = await db.invoices.add(record);
      return { ...record, id };
    }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: invoiceKeys.all }); await client.invalidateQueries({ queryKey: ["products"] }); },
  });
}
export function useUpdateInvoiceMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: number; values: InvoiceValues }) => db.transaction("rw", db.invoices, db.products, async () => {
      const old = await db.invoices.get(id);
      if (!old) throw new Error("فاکتور پیدا نشد.");
      await applyStock(old.items ?? [], 1);
      await applyStock(values.items, -1);
      return db.invoices.update(id, values);
    }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: invoiceKeys.all }); await client.invalidateQueries({ queryKey: ["products"] }); },
  });
}
export function useUpdateInvoiceStatusMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: InvoiceStatus }) => db.invoices.update(id, { status }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: invoiceKeys.all }); },
  });
}
export function useDeleteInvoiceMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => db.transaction("rw", db.invoices, db.products, async () => {
      const invoice = await db.invoices.get(id);
      if (invoice) await applyStock(invoice.items ?? [], 1);
      await db.invoices.delete(id);
    }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: invoiceKeys.all }); await client.invalidateQueries({ queryKey: ["products"] }); },
  });
}
