import { ArrowUpRight, Sparkles } from "lucide-react";
import { MemberSwitcher } from "./MemberSwitcher";

export function HeroHeader() {
  return (
    <header className="relative z-10 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-xl font-extrabold text-white shadow-lg shadow-blue-200">S</div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">SkillSwap</h1>
              <span className="rounded-full bg-brand-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-700">Campus edition</span>
            </div>
            <p className="mt-0.5 text-sm font-medium text-slate-500">Teach one hour. Learn one hour.</p>
            <p className="mt-1 text-[11px] font-semibold text-slate-400">Roll No: <span className="text-slate-600">REPLACE_WITH_YOUR_ROLL_NUMBER</span></p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div className="hidden items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 md:flex"><Sparkles size={14}/> Learn by sharing</div>
          <MemberSwitcher />
        </div>
      </div>
    </header>
  );
}