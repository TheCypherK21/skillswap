import { ChevronDown, UserRound } from "lucide-react";
import { useApp } from "../../context/AppContext";

export function MemberSwitcher() {
  const { members, activeMember, setActiveMember } = useApp();
  return (
    <label className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><UserRound size={16}/></span>
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">Demo member</span>
        <select aria-label="Switch demo member" value={activeMember.id} onChange={(e) => setActiveMember(e.target.value)} className="max-w-[180px] cursor-pointer appearance-none truncate bg-transparent pr-4 text-sm font-bold text-slate-800 outline-none">
          {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
        </select>
      </span>
      <ChevronDown size={15} className="shrink-0 text-slate-400"/>
    </label>
  );
}