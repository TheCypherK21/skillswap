import { ArrowRight, BookOpen, Compass, GraduationCap, Wallet } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card } from "../components/common/Card";

export function Dashboard({ navigate }) {
  const { activeMember, offers } = useApp();
  const stats = [
    { label:"Starting credits", value:activeMember.initialCredits, icon:Wallet, note:"Demo wallet balance" },
    { label:"Skills to explore", value:offers.length, icon:Compass, note:"Community offers" },
    { label:"Your offers", value:offers.filter(o=>o.mentorId===activeMember.id).length, icon:GraduationCap, note:"Skills you share" }
  ];
  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-300">Welcome back</p><h3 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">{activeMember.name}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Your next great skill exchange could start with one conversation. Browse what your campus community can teach.</p><button className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-blue-50" onClick={()=>navigate("marketplace")}>Explore marketplace <ArrowRight size={16}/></button></div>
    <div className="grid gap-4 sm:grid-cols-3">{stats.map(({label,value,icon:Icon,note})=><Card key={label} className="p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={18}/></span></div><p className="mt-4 font-display text-3xl font-extrabold">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></Card>)}</div>
    <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><BookOpen size={19}/></div><div><h4 className="font-bold">Your knowledge has value</h4><p className="mt-1 text-sm text-slate-500">Create an offer and turn what you know into learning time.</p></div></div><button className="btn-secondary" onClick={()=>navigate("mentor")}>Open Mentor Desk <ArrowRight size={15}/></button></Card>
  </div>;
}