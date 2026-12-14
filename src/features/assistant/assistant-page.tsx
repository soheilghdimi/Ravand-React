import { useState, type FormEvent } from "react";
import { Bot, Send, Sparkles, UserRound } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
}
const suggestions = [
  "کدام محصولات موجودی کمی دارند؟",
  "مجموع فاکتورهای پرداخت‌شده چقدر است؟",
  "برای بررسی فروش از کجا شروع کنم؟",
];

export function AssistantPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "سلام! من دستیار نمایشی روند هستم. فعلاً به مدل هوش مصنوعی واقعی متصل نیستم.",
    },
  ]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text },
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text: "این بخش هنوز به مدل متصل نیست. پس از هماهنگی با مهندس AI، پاسخ واقعی اینجا نمایش داده خواهد شد.",
      },
    ]);
    setInput("");
  }
  return (
    <>
      <PageHeading
        title="دستیار هوشمند"
        description="گفت‌وگو درباره موجودی، فاکتورها و گزارش‌های کسب‌وکار"
      />
      <Card className="mx-auto max-w-6xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border p-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#e4f7f6] text-[#007f80]">
            <Bot size={22} />
          </span>
          <div>
            <h2 className="font-bold">دستیار روند</h2>
            <p className="mt-1 text-xs text-slate-400">
              نسخه نمایشی · بدون اتصال به مدل واقعی
            </p>
          </div>
          <span className="mr-auto rounded-full bg-amber-50 px-3 py-1 text-[10px] text-amber-700">
            آزمایشی
          </span>
        </div>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="rounded-full border border-slate-200 px-3 py-2 text-xs text-[#526575] hover:bg-[#e4f7f6]"
              >
                {s}
              </button>
            ))}
          </div>
          <div
            aria-live="polite"
            className="mb-4 max-h-115 min-h-64 space-y-4 overflow-y-auto rounded-2xl bg-muted p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${m.role === "user" ? "bg-slate-200" : "bg-[#c9f1ed] text-[#007f80]"}`}
                >
                  {m.role === "user" ? (
                    <UserRound size={16} />
                  ) : (
                    <Sparkles size={16} />
                  )}
                </span>
                <p
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${m.role === "user" ? "bg-primary text-white" : "border border-border bg-white text-[#526575]"}`}
                >
                  {m.text}
                </p>
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="flex gap-2">
            <Input
              aria-label="متن پیام"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سؤال خود را بنویسید..."
            />
            <Button type="submit" aria-label="ارسال پیام">
              <Send size={16} /> ارسال
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
