import { Inbox } from "lucide-react";
export function EmptyState({ title, description, action }) {
  return <div className="flex flex-col items-center px-5 py-12 text-center">
    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400"><Inbox size={22}/></div>
    <h3 className="font-bold text-slate-800">{title}</h3>
    <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
    {action ? <div className="mt-4">{action}</div> : null}
  </div>;
}