# وضعیت پیاده‌سازی روند پس از مهاجرت به Vite

## انجام‌شده در این نسخه
- انتقال پوسته و صفحات از Next.js App Router به React SPA با Vite و React Router.
- حفظ Featureها، کامپوننت‌ها، Queryها، Zustand و Dexie و مسیرهای اصلی محصول.
- استفاده از HashRouter برای کارکرد مسیرها روی GitHub Pages بدون نیاز به rewrite سمت سرور.
- انتقال استایل Tailwind v4 به پلاگین رسمی Vite و حفظ فونت Shabnam و لوگوها.
- تنظیم Build خروجی `dist` و به‌روزرسانی GitHub Actions.
- اضافه‌کردن vite-plugin-pwa با به‌روزرسانی خودکار Service Worker و کش فایل‌های استاتیک.
- حذف وابستگی‌های Next.js و تنظیم alias مسیرهای `@/`.
- جایگزینی مسیر صوتی iOS: MediaRecorder برای ضبط در iPhone و endpoint قابل تنظیم برای Speech-to-Text.

## محدودیت‌ها و نیازمندی‌های Backend
- در iOS، Web Speech API ممکن است `service-not-allowed` بدهد؛ رابط iPhone مستقیماً مسیر MediaRecorder را ارائه می‌دهد.
- تبدیل فایل ضبط‌شده به متن بدون سرویس Speech-to-Text انجام نمی‌شود. Backend باید endpoint multipart با فیلد `file` و پاسخ JSON شامل `text` ارائه کند. مقدار آدرس در `VITE_SPEECH_TO_TEXT_URL` تنظیم می‌شود.
- این ZIP شامل تغییر Backend جاوا نیست؛ قرارداد endpoint در README آمده و باید با همکار Backend هماهنگ شود.
- همگام‌سازی چنددستگاهی و اتصال واقعی AI همچنان نیازمند Backend است.
- PWA پوسته و assetها را cache می‌کند؛ ذخیره داده‌های تجاری همچنان با Dexie/IndexedDB انجام می‌شود و پشتیبان‌گیری ضروری است.

## راستی‌آزمایی
به‌دلیل عدم دسترسی شبکه به npm registry در محیط ساخت، نصب وابستگی‌ها timeout شد و lockfile جدید تولید نشد. بنابراین typecheck، lint، build و Playwright در این محیط اجرا و تأیید نشده‌اند. پس از دریافت سورس، ابتدا `npm install` اجرا کنید تا `package-lock.json` متناسب با Vite تولید شود؛ سپس دستورات README را اجرا کنید.
