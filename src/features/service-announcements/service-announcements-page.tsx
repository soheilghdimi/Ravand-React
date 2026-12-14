
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db/database";
import type {
  ServiceAnnouncementItem,
  ServiceAnnouncementRecord,
} from "@/lib/db/records";
import { formatCurrency, formatNumber } from "@/lib/format";
import { AnnouncementForm } from "@/features/service-announcements/components/announcement-form";
import { AnnouncementList } from "@/features/service-announcements/components/announcement-list";
import {
  AnnouncementPrint,
  type AnnouncementPrintSize,
} from "@/features/service-announcements/components/announcement-print";
import { VoiceInput } from "@/features/service-announcements/components/voice-input";
import { parseSpokenServices } from "@/features/service-announcements/voice-parser";

const createItem = (): ServiceAnnouncementItem => ({
  id: crypto.randomUUID(),
  serviceName: "",
  quantity: 1,
  unitPrice: 0,
  recipientName: "",
});

const defaultTitle = () =>
  `اعلام خدمات ${new Intl.DateTimeFormat("fa-IR").format(new Date())}`;

function buildAnnouncementText(record: ServiceAnnouncementRecord) {
  const lines = [
    `📋 ${record.title}`,
    `تاریخ: ${new Intl.DateTimeFormat("fa-IR").format(new Date(record.createdAt))}`,
    "",
    ...record.items.map((item, index) => {
      const recipient = item.recipientName
        ? ` | مشتری: ${item.recipientName}`
        : "";
      return `${formatNumber(index + 1)}. ${item.serviceName}${recipient}\n   ${formatNumber(item.quantity)} × ${formatCurrency(item.unitPrice)} = ${formatCurrency(item.quantity * item.unitPrice)}`;
    }),
    "",
    `مجموع نهایی: ${formatCurrency(record.total)}`,
    "",
    "تهیه‌شده با روند",
  ];
  return lines.join("\n");
}

export function ServiceAnnouncementsPage() {
  const [records, setRecords] = useState<ServiceAnnouncementRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [items, setItems] = useState<ServiceAnnouncementItem[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [printRecord, setPrintRecord] =
    useState<ServiceAnnouncementRecord | null>(null);
  const [printSize, setPrintSize] = useState<AnnouncementPrintSize>("a4");

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
        0,
      ),
    [items],
  );
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fa");
    return records.filter((record) =>
      `${record.title} ${record.items.map((item) => `${item.serviceName} ${item.recipientName}`).join(" ")}`
        .toLocaleLowerCase("fa")
        .includes(query),
    );
  }, [records, search]);

  const refresh = useCallback(async () => {
    setLoadingRecords(true);
    try {
      const result = await db.serviceAnnouncements
        .orderBy("createdAt")
        .reverse()
        .toArray();
      setRecords(result);
      setLoadError("");
    } catch {
      setLoadError("خواندن سوابق اعلام خدمات از حافظه مرورگر انجام نشد.");
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function openCreate() {
    setEditingId(null);
    setTitle(defaultTitle());
    setItems([createItem()]);
    setMessage("");
    setModalOpen(true);
  }

  function openEdit(record: ServiceAnnouncementRecord) {
    setEditingId(record.id ?? null);
    setTitle(record.title);
    setItems(record.items.map((item) => ({ ...item })));
    setMessage("");
    setModalOpen(true);
  }

  function applyVoice(transcript: string) {
    const parsed = parseSpokenServices(transcript);
    if (!parsed.length) {
      setMessage(
        "موردی تشخیص داده نشد. نام خدمت، تعداد و مبلغ را واضح بیان کنید.",
      );
      setEditingId(null);
      setTitle(defaultTitle());
      setItems([createItem()]);
    } else {
      setEditingId(null);
      setTitle(defaultTitle());
      setItems(parsed);
      setMessage(
        `${formatNumber(parsed.length)} ردیف استخراج شد؛ پیش از ثبت آن‌ها را بررسی کنید.`,
      );
    }
    setModalOpen(true);
  }

  function closeModal() {
    if (!busy) setModalOpen(false);
  }
  function updateItem(id: string, patch: Partial<ServiceAnnouncementItem>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  async function save() {
    const validItems = items.filter(
      (item) =>
        item.serviceName.trim() &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.unitPrice) &&
        item.unitPrice >= 0,
    );
    if (!title.trim()) {
      setMessage("عنوان اعلام خدمات را وارد کنید.");
      return;
    }
    if (!validItems.length) {
      setMessage("حداقل یک ردیف خدمت معتبر وارد کنید.");
      return;
    }

    setBusy(true);
    try {
      const now = new Date().toISOString();
      const previous = records.find((record) => record.id === editingId);
      const record: ServiceAnnouncementRecord = {
        ...(editingId !== null ? { id: editingId } : {}),
        title: title.trim(),
        items: validItems.map((item) => ({
          ...item,
          serviceName: item.serviceName.trim(),
          recipientName: item.recipientName.trim(),
        })),
        total: validItems.reduce(
          (sum, item) => sum + item.quantity * item.unitPrice,
          0,
        ),
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
      };

      if (editingId !== null) {
        await db.serviceAnnouncements.put(record);
      } else {
        await db.serviceAnnouncements.add(record);
      }
      await refresh();
      setMessage("");
      setModalOpen(false);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "ذخیره اطلاعات انجام نشد.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(record: ServiceAnnouncementRecord) {
    if (
      record.id === undefined ||
      !window.confirm(`«${record.title}» حذف شود؟`)
    )
      return;
    try {
      await db.serviceAnnouncements.delete(record.id);
      await refresh();
    } catch {
      setLoadError("حذف اعلام خدمات انجام نشد. دوباره تلاش کنید.");
    }
  }

  async function copyAnnouncement(record: ServiceAnnouncementRecord) {
    const text = buildAnnouncementText(record);
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("copy-failed");
      }
      setMessage(
        "متن اعلام خدمات کپی شد و آماده ارسال در واتساپ یا پیامک است.",
      );
    } catch {
      setMessage("کپی متن انجام نشد. مجوز Clipboard مرورگر را بررسی کنید.");
    }
  }

  return (
    <>
      <PageHeading
        title="اعلام خدمات"
        description="ثبت چند خدمت در یک اعلام، با ورود دستی یا ویس"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> ثبت دستی
          </Button>
        }
      />

      <div className="mb-5">
        <VoiceInput onApply={applyVoice} />
      </div>
      {message && !modalOpen ? (
        <p
          role="status"
          className="mb-4 rounded-xl border border-primary/20 bg-primary-soft p-3 text-xs text-primary-strong"
        >
          {message}
        </p>
      ) : null}
      {loadError ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
        >
          {loadError}
        </p>
      ) : null}
      <AnnouncementList
        records={filteredRecords}
        loading={loadingRecords}
        search={search}
        onSearch={setSearch}
        onEdit={openEdit}
        onPrint={(record) => {
          setPrintSize("a4");
          setPrintRecord(record);
        }}
        onCopy={(record) => void copyAnnouncement(record)}
        onDelete={(record) => void remove(record)}
      />
      <AnnouncementForm
        open={modalOpen}
        editing={editingId !== null}
        title={title}
        items={items}
        total={total}
        busy={busy}
        message={message}
        onClose={closeModal}
        onTitleChange={setTitle}
        onItemChange={updateItem}
        onAddItem={() => setItems((current) => [...current, createItem()])}
        onRemoveItem={(id) =>
          setItems((current) => current.filter((item) => item.id !== id))
        }
        onSave={() => void save()}
      />
      {printRecord ? (
        <AnnouncementPrint
          record={printRecord}
          size={printSize}
          onSizeChange={setPrintSize}
          onClose={() => setPrintRecord(null)}
        />
      ) : null}
    </>
  );
}
