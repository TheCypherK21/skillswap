import { CheckCircle2, AlertCircle, X } from "lucide-react";
export function Toast({ toast }) {
  if (!toast) return null;
  const Icon = toast.type === "error" ? AlertCircle : CheckCircle2;
  return <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
    <Icon size={19} className={toast.type === "error" ? "text-rose-500" : "text-emerald-500"}/>
    <span className="text-sm font-medium text-slate-700">{toast.message}</span>
  </div>;
}