/** IndexedDB persistence contracts. Domain-facing modules re-export these types. */
export interface ProductRecord {
  id?: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
  active: boolean;
}

export interface CustomerRecord {
  id?: number;
  name: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItemRecord {
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export type InvoiceStatus = "draft" | "paid" | "unpaid";

export interface InvoiceRecord {
  id?: number;
  invoiceNumber: string;
  customerName: string;
  customerId?: number;
  description: string;
  amount: number;
  items?: InvoiceItemRecord[];
  discount?: number;
  status: InvoiceStatus;
  createdAt: string;
}

export interface ServiceAnnouncementItem {
  id: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  recipientName: string;
}

export interface ServiceAnnouncementRecord {
  id?: number;
  title: string;
  items: ServiceAnnouncementItem[];
  total: number;
  createdAt: string;
  updatedAt: string;
}
