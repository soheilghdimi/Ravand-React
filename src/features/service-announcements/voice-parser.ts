import type { ServiceAnnouncementItem } from "@/lib/db/records";

const quantityWords: Record<string, number> = {
  یک: 1, یه: 1, دو: 2, سه: 3, چهار: 4, پنج: 5,
  شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10,
};

const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

function parseQuantity(text: string): number {
  const numeric = text.match(/(\d+)\s*(?:عدد|تا|مورد)/);
  if (numeric) return Math.max(1, Number(numeric[1]));
  const word = text.match(/(یک|یه|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده)\s*(?:عدد|تا|مورد)/);
  return word ? quantityWords[word[1]] : 1;
}

function parseAmount(text: string): number | null {
  const match = text.match(/(\d[\d,]*)\s*(هزار|میلیون)?\s*(?:تومان|تومن)/i);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ""));
  return amount * (match[2] === "میلیون" ? 1_000_000 : match[2] === "هزار" ? 1_000 : 1);
}

export function parseSpokenServices(transcript: string): ServiceAnnouncementItem[] {
  const normalized = normalizeDigits(transcript);
  const chunks = normalized
    .split(/[,،؛;]+|\s+(?=(?:یک|یه|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|\d+)\s*(?:عدد|تا|مورد))/)
    .map((part) => part.trim())
    .filter(Boolean);

  return chunks.flatMap((chunk) => {
    const unitPrice = parseAmount(chunk);
    if (unitPrice === null) return [];

    const recipient = chunk.match(/(?:برای\s*)?(آقای|آقا|خانم|اقای)\s+([^،؛,]+?)(?=\s+\d|$)/i);
    const recipientName = recipient ? `${recipient[1]} ${recipient[2]}`.trim() : "";
    const serviceName = chunk
      .replace(/\d[\d,]*\s*(?:هزار|میلیون)?\s*(?:تومان|تومن)/i, " ")
      .replace(/(?:یک|یه|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|\d+)\s*(?:عدد|تا|مورد)/, " ")
      .replace(/(?:برای\s*)?(?:آقای|آقا|خانم|اقای)\s+.+$/i, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!serviceName) return [];
    return [{
      id: crypto.randomUUID(),
      serviceName,
      quantity: parseQuantity(chunk),
      unitPrice,
      recipientName,
    }];
  });
}
