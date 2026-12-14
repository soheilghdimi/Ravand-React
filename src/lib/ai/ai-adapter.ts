import { z } from "zod";

/**
 * Replace the demo implementation with the AI Engineer's actual runtime.
 * This deliberately does not pretend a model is already connected.
 */
export const AIActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("sales_summary"),
    period: z.enum(["today", "this_month", "last_month"]),
  }),
  z.object({
    type: z.literal("low_stock"),
    threshold: z.number().int().min(0).max(1000),
  }),
  z.object({ type: z.literal("help"), question: z.string().min(1).max(500) }),
]);

export type AIAction = z.infer<typeof AIActionSchema>;

export interface AIAdapter {
  interpret(text: string): Promise<AIAction>;
}

export class DemoAIAdapter implements AIAdapter {
  async interpret(text: string): Promise<AIAction> {
    // UI demo only: replace with a real local runtime integration.
    const normalized = text.replace(/\s+/g, " ").trim();
    if (/موجودی|کمتر|کمبود|ناموجود/.test(normalized)) {
      return { type: "low_stock", threshold: 5 };
    }
    if (/فروش|درآمد|گزارش/.test(normalized)) {
      return {
        type: "sales_summary",
        period: /ماه قبل/.test(normalized)
          ? "last_month"
          : /امروز/.test(normalized)
            ? "today"
            : "this_month",
      };
    }
    return { type: "help", question: normalized || "راهنمایی" };
  }
}

export const aiAdapter: AIAdapter = new DemoAIAdapter();
