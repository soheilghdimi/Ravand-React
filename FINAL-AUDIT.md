# گزارش مهاجرت Next.js به React + Vite

## تغییرات معماری
- Next.js App Router حذف و با React 19، Vite و React Router جایگزین شد.
- از HashRouter استفاده شده تا مسیرهای داخلی روی GitHub Pages نیز بدون تنظیم rewrite سمت سرور کار کنند.
- `base` در Vite در GitHub Actions روی `/Ravand/` و در محیط محلی روی `/` تنظیم می‌شود.
- Tailwind CSS v4 از طریق `@tailwindcss/vite` پردازش می‌شود.
- PWA از طریق `vite-plugin-pwa` تولید و Service Worker آن خودکار به‌روزرسانی می‌شود.

## حفظ قابلیت‌ها
صفحات داشبورد، محصولات، فاکتورها، اعلام خدمات، مشتریان، موجودی، گزارش‌ها و دستیار با Featureها و منطق موجود حفظ شده‌اند. دیتابیس Dexie، Queryها، Zustand، فرم‌ها و schemaها عمداً بازنویسی نشده‌اند تا رفتار داده‌ای نسخه قبلی تغییر نکند.

## Voice در iOS
Chrome در iPhone از موتور WebKit استفاده می‌کند و پشتیبانی Web Speech API در آن قابل اتکا نیست. برای همین iPhone به مسیر MediaRecorder هدایت می‌شود. فایل صوتی با multipart/form-data به `VITE_SPEECH_TO_TEXT_URL` ارسال می‌شود و endpoint باید `{ "text": "..." }` برگرداند. این اتصال تا زمان آماده‌شدن endpoint جاوا کامل نیست؛ ضبط صدا در کلاینت پیاده‌سازی شده اما تبدیل متن وابسته به Backend است.

## مواردی که نیاز به تصمیم/توسعه جدا دارند
- قرارداد دقیق Speech-to-Text با همکار Backend (فرمت فایل، محدودیت حجم، احراز هویت، CORS و پاسخ).
- تکمیل API اصلی، احراز هویت و Sync.
- بازبینی چرخه موجودی و وضعیت فاکتورها پیش از استفاده مالی عملیاتی.
- تست روی دستگاه واقعی iPhone و Android با HTTPS و مجوز میکروفون.

## وضعیت تست
این محیط به npm registry دسترسی مؤثر نداشت و `npm install` پس از timeout متوقف شد. به همین دلیل Build، Typecheck، Lint و Playwright قابل اجرا و تأیید نبودند. lockfile قدیمی Next.js حذف شده؛ اجرای `npm install` در محیط توسعه باید lockfile جدید را بسازد.
