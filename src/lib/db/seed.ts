import { db } from "@/lib/db/database";

let seedPromise: Promise<void> | undefined;

export function seedDatabase(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedIfEmpty().catch((error: unknown) => {
      seedPromise = undefined;
      throw error;
    });
  }
  return seedPromise;
}

async function seedIfEmpty(): Promise<void> {
  await db.transaction("rw", db.products, db.invoices, async () => {
    if ((await db.products.count()) > 0) return;
    const now = new Date().toISOString();
    await db.products.bulkAdd([
      {
        name: "سمعک پشت‌گوشی مدل A",
        sku: "HA-100",
        category: "سمعک",
        price: 18_500_000,
        stock: 8,
        createdAt: now,
        updatedAt: now,
        active: true,
      },
      {
        name: "باتری سمعک بسته ۶ عددی",
        sku: "BT-006",
        category: "لوازم جانبی",
        price: 280_000,
        stock: 24,
        createdAt: now,
        updatedAt: now,
        active: true,
      },
      {
        name: "قالب سیلیکونی",
        sku: "AC-210",
        category: "خدمات و لوازم",
        price: 950_000,
        stock: 3,
        createdAt: now,
        updatedAt: now,
        active: true,
      },
    ]);
    await db.invoices.bulkAdd([
      {
        invoiceNumber: "SH-1405-001",
        customerName: "مشتری نمونه",
        description: "سمعک پشت‌گوشی",
        amount: 18_500_000,
        status: "paid",
        createdAt: now,
      },
      {
        invoiceNumber: "SH-1405-002",
        customerName: "مشتری نمونه ۲",
        description: "قالب سیلیکونی",
        amount: 950_000,
        status: "unpaid",
        createdAt: now,
      },
    ]);
  });
}
