import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Ravand UI error:", error, info.componentStack);
  }

  private retry = () => window.location.reload();

  render() {
    if (this.state.error) {
      return (
        <main className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <span className="text-2xl font-bold">!</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">بارگذاری این بخش با مشکل مواجه شد</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">ممکن است دسترسی به اطلاعات موقتاً برقرار نباشد. دوباره تلاش کنید.</p>
          <button type="button" onClick={this.retry} className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-strong">تلاش دوباره</button>
        </main>
      );
    }
    return this.props.children;
  }
}
