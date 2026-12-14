import { Button } from "@/components/ui/button";

type Props = {
  onRetry: () => void;
  message?: string;
};

export function QueryError({
  onRetry,
  message = "دریافت اطلاعات با مشکل مواجه شد.",
}: Props) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
    >
      <p className="text-sm font-semibold text-rose-800">{message}</p>
      <p className="mt-2 text-xs text-rose-700">
        اتصال یا فضای ذخیره‌سازی مرورگر را بررسی کنید و دوباره تلاش کنید.
      </p>
      <Button className="mt-4" size="sm" variant="outline" onClick={onRetry}>
        تلاش دوباره
      </Button>
    </div>
  );
}
