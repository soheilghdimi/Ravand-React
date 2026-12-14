import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/db/database";
import type { CustomerRecord } from "@/lib/db/records";
export type CustomerFormValues = Pick<CustomerRecord, "name" | "phone" | "address" | "notes">;
export const customerKeys = { all: ["customers"] as const };
export function useCustomersQuery() {
  return useQuery({ queryKey: customerKeys.all, queryFn: () => db.customers.orderBy("updatedAt").reverse().toArray() });
}
export function useCreateCustomerMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (values: CustomerFormValues) => {
      const now = new Date().toISOString();
      const record: CustomerRecord = { ...values, createdAt: now, updatedAt: now };
      const id = await db.customers.add(record);
      return { ...record, id };
    },
    onSuccess: () => client.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
export function useUpdateCustomerMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: CustomerFormValues }) =>
      db.customers.update(id, { ...values, updatedAt: new Date().toISOString() }),
    onSuccess: () => client.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
export function useDeleteCustomerMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const linked = await db.invoices.where("customerId").equals(id).count();
      if (linked) throw new Error("برای این مشتری فاکتور ثبت شده است؛ حذف ممکن نیست.");
      await db.customers.delete(id);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
