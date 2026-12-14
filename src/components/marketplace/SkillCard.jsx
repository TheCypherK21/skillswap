import { Code2, Languages, PenTool, Music2, Table, Database, Palette, Mic2, GitBranch, AudioLines, ChartNoAxesCombined, BriefcaseBusiness, Clock3, Star, Users, ArrowUpRight } from "lucide-react";
import { Card } from "../common/Card";

const icons = { Code2, Languages, PenTool, Music2, Table, Database, Palette, Mic2, GitBranch, AudioLines, ChartNoAxesCombined, BriefcaseBusiness };
const tones = { blue:"bg-blue-50 text-blue-600", orange:"bg-orange-50 text-orange-600", violet:"bg-violet-50 text-violet-600", pink:"bg-pink-50 text-pink-600", green:"bg-emerald-50 text-emerald-600" };

export function SkillCard({ offer, mentorName, currentMemberId, onBook }) {
  const Icon = icons[offer.icon] || Code2;
  const ownOffer = offer.mentorId === currentMemberId;
  const full = offer.openSlots < 1;
  return <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-md">
    <div className="flex items-start justify-between gap-3">
      <div className={`grid h-11 w-11 place-items-center rounded-xl ${tones[offer.color] || tones.blue}`}><Icon size={21}/></div>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{offer.category}</span>
    </div>
    <h3 className="mt-4 font-display text-base font-extrabold leading-snug text-slate-900">{offer.title}</h3>
    <p className="mt-1 text-sm text-slate-500">Mentor: {mentorName}</p>
    <p className="mt-3 min-h-[40px] text-sm leading-5 text-slate-500">{offer.description}</p>
    <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
      <span className="rounded-lg bg-slate-50 px-2 py-1">{offer.level}</span>
      <span className="flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1"><Clock3 size={12}/>{offer.duration} min</span>
      <span className="flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1"><Star size={12} className="fill-amber-400 text-amber-400"/>{Number(offer.rating || 0).toFixed(1)} ({offer.ratingCount || 0})</span>
    </div>
    <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
      <div><p className="font-display text-lg font-extrabold text-slate-900">{offer.creditCost} <span className="text-xs font-semibold text-slate-400">credits</span></p><p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400"><Users size={12}/>{full ? "0 available slots" : `${offer.openSlots} available slots`}</p></div>
      {ownOffer ? <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">Your offer</span> : full ? <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500">Fully Booked</span> : <button onClick={onBook} className="btn-primary px-3 py-2 text-xs">Book session <ArrowUpRight size={14}/></button>}
    </div>
  </Card>;
}
