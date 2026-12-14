import { z } from "zod";
export const invoiceSchema = z.object({
  customerName: z.string().trim().min(2, "نام مشتری را وارد کنید"),
  description: z.string().trim().min(2, "شرح فاکتور را وارد کنید"),
  amount: z.coerce.number().finite().positive("مبلغ باید بیشتر از صفر باشد"),
});
export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
