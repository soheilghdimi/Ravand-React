import { z } from "zod";
export const productSchema = z.object({
  name: z.string().trim().min(2, "نام محصول حداقل ۲ حرف باشد"),
  sku: z.string().trim().min(1, "کد محصول الزامی است"),
  category: z.string().trim().min(1, "دسته‌بندی الزامی است"),
  price: z.coerce.number().finite().min(0, "قیمت نمی‌تواند منفی باشد"),
  stock: z.coerce.number().int().min(0, "موجودی نمی‌تواند منفی باشد"),
  active: z.boolean().default(true),
});
export type ProductFormValues = z.infer<typeof productSchema>;
export type ProductFormInput = z.input<typeof productSchema>;
