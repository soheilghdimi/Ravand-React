import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db/database";
import type {
  CustomerRecord,
  InvoiceRecord,
  ProductRecord,
  ServiceAnnouncementRecord,
} from "@/lib/db/records";

type BackupPayload = {
  app: string;
  version: number;
  exportedAt: string;
  products: unknown[];
  invoices: unknown[];
  customers?: unknown[];
  serviceAnnouncements?: unknown[];
};
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isProduct(value: unknown): value is ProductRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.sku === "string" &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    typeof value.stock === "number" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    (value.active === undefined || typeof value.active === "boolean") &&
    (value.id === undefined || typeof value.id === "number")
  );
}
function isCustomer(value: unknown): value is CustomerRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.phone === "string" &&
    typeof value.address === "string" &&
    typeof value.notes === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    (value.id === undefined || typeof value.id === "number")
  );
}
function isInvoice(value: unknown): value is InvoiceRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.invoiceNumber === "string" &&
    typeof value.customerName === "string" &&
    typeof value.description === "string" &&
    typeof value.amount === "number" &&
    ["draft", "paid", "unpaid"].includes(String(value.status)) &&
    typeof value.createdAt === "string" &&
    (value.id === undefined || typeof value.id === "number")
  );
}
function isServiceAnnouncement(
  value: unknown,
): value is ServiceAnnouncementRecord {
  if (
    !isRecord(value) ||
    typeof value.title !== "string" ||
    typeof value.total !== "number" ||
    typeof value.createdAt !== "string" ||
    typeof value.updatedAt !== "string" ||
    !Array.isArray(value.items)
  )
    return false;
  return value.items.every(
    (item) =>
      isRecord(item) &&
      typeof item.id === "string" &&
      typeof item.serviceName === "string" &&
      typeof item.quantity === "number" &&
      typeof item.unitPrice === "number" &&
      typeof item.recipientName === "string",
  );
}
export function BackupRestore() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function exportBackup() {
    setBusy(true);
    setMessage("");
    try {
      const payload: BackupPayload = {
        app: "ravand",
        version: 3,
        exportedAt: new Date().toISOString(),
        products: await db.products.toArray(),
        invoices: await db.invoices.toArray(),
        customers: await db.customers.toArray(),
        serviceAnnouncements: await db.serviceAnnouncements.toArray(),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ravand-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("فایل پشتیبان آماده شد.");
    } catch {
      setMessage("تهیه نسخه پشتیبان ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }
  async function importBackup(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (
        !isRecord(parsed) ||
        parsed.app !== "ravand" ||
        !Array.isArray(parsed.products) ||
        !Array.isArray(parsed.invoices)
      )
        throw new Error("invalid");
      if (
        !parsed.products.every(isProduct) ||
        !parsed.invoices.every(isInvoice)
      )
        throw new Error("invalid");
      if (
        parsed.customers !== undefined &&
        (!Array.isArray(parsed.customers) ||
          !parsed.customers.every(isCustomer))
      )
        throw new Error("invalid");
      if (
        parsed.serviceAnnouncements !== undefined &&
        (!Array.isArray(parsed.serviceAnnouncements) ||
          !parsed.serviceAnnouncements.every(isServiceAnnouncement))
      )
        throw new Error("invalid");
      const products = parsed.products as ProductRecord[];
      const invoices = parsed.invoices as InvoiceRecord[];
      const customers = (parsed.customers ?? []) as CustomerRecord[];
      const announcements = (parsed.serviceAnnouncements ??
        []) as ServiceAnnouncementRecord[];
      if (
        !window.confirm(
          "با بازیابی پشتیبان، اطلاعات فعلی جایگزین می‌شوند. قبل از ادامه از اطلاعات فعلی نسخه پشتیبان بگیرید. ادامه می‌دهید؟",
        )
      )
        return;
      await db.transaction(
        "rw",
        db.products,
        db.invoices,
        db.customers,
        db.serviceAnnouncements,
        async () => {
          await db.products.clear();
          await db.invoices.clear();
          await db.products.bulkPut(
            products.map((p) => ({ ...p, active: p.active ?? true })),
          );
          await db.invoices.bulkPut(invoices);
          if (parsed.customers !== undefined) {
            await db.customers.clear();
            await db.customers.bulkPut(customers);
          }
          if (parsed.serviceAnnouncements !== undefined) {
            await db.serviceAnnouncements.clear();
            await db.serviceAnnouncements.bulkPut(announcements);
          }
        },
      );
      window.location.reload();
    } catch {
      setMessage("فایل انتخاب‌شده معتبر نیست یا بازیابی آن انجام نشد.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2 justify-end">
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => void importBackup(e.target.files?.[0])}
      />
      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => void exportBackup()}
      >
        <Download size={15} />
        <span className="hidden sm:block">پشتیبان‌گیری</span>
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={15} />
        <span className="hidden sm:block">بازیابی اطلاعات</span>
      </Button>
      {message ? (
        <span
          role="status"
          className="w-full text-[10px] text-slate-500 sm:w-auto"
          style={{ textAlign: "end" }}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}
