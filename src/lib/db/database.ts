import Dexie, { type EntityTable } from "dexie";
import type {
  CustomerRecord,
  InvoiceRecord,
  ProductRecord,
  ServiceAnnouncementRecord,
} from "@/lib/db/records";

class RavandDatabase extends Dexie {
  products!: EntityTable<ProductRecord, "id">;
  invoices!: EntityTable<InvoiceRecord, "id">;
  customers!: EntityTable<CustomerRecord, "id">;
  serviceAnnouncements!: EntityTable<ServiceAnnouncementRecord, "id">;
  constructor() {
    super("ravand");
    this.version(1).stores({
      products: "++id,name,sku,category,stock,updatedAt",
      invoices: "++id,invoiceNumber,customerName,status,createdAt",
    });
    this.version(2).stores({
      products: "++id,name,sku,category,stock,active,updatedAt",
      invoices: "++id,invoiceNumber,customerName,status,createdAt",
    }).upgrade(async (tx) => {
      await tx.table("products").toCollection().modify((product) => {
        product.active ??= true;
      });
    });
    this.version(3).stores({
      products: "++id,name,sku,category,stock,active,updatedAt",
      invoices: "++id,invoiceNumber,customerName,customerId,status,createdAt",
      customers: "++id,name,phone,createdAt,updatedAt",
    }).upgrade(async (tx) => {
      await tx.table("invoices").toCollection().modify((invoice) => {
        invoice.items ??= [];
        invoice.discount ??= 0;
      });
    });
    this.version(4).stores({
      products: "++id,name,sku,category,stock,active,updatedAt",
      invoices: "++id,invoiceNumber,customerName,customerId,status,createdAt",
      customers: "++id,name,phone,createdAt,updatedAt",
      serviceAnnouncements: "++id,title,createdAt,updatedAt",
    });
  }
}
export const db = new RavandDatabase();
