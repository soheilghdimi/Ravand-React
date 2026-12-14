export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}
export function formatCurrency(value: number): string {
  return `${formatNumber(value)} تومان`;
}
export function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}
