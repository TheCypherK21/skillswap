import { useEffect, useMemo, useState } from "react";
import { Plus, GraduationCap, BookOpen, Users, Clock3, CheckCircle2, CalendarClock, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { EmptyState } from "../components/common/EmptyState";
import { formatDateTime } from "../utils/dateUtils";

const categories = ["Programming","Design","Languages","Music","Data","Communication","Career","Productivity"];
const localDateTime = (date) => { const d=new Date(date.getTime()-date.getTimezoneOffset()*60000); return d.toISOString().slice(0,16); };
const freshSlot = () => localDateTime(new Date(Date.now()+24*60*60*1000));
const blank = () => ({ title:"", category:"Programming", level:"Beginner", duration:"60", creditCost:"3", description:"", slots:[freshSlot()] });

export function MentorDesk({ notify }) {
  const { activeMember, offers, bookings, members, createOffer, completeSession } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [, setClock] = useState(Date.now());
  useEffect(()=>{ const timer=window.setInterval(()=>setClock(Date.now()),30000); return ()=>window.clearInterval(timer); },[]);
  const myOffers = offers.filter((offer)=>offer.mentorId===activeMember.id);
  const myOfferIds = new Set(myOffers.map(o=>o.id));
  const myBookings = useMemo(()=>bookings.filter(b=>myOfferIds.has(b.offerId)).sort((a,b)=>new Date(a.startTime)-new Date(b.startTime)),[bookings,offers,activeMember.id]);
  const set = (key,value)=>setForm((current)=>({...current,[key]:value}));
  const setSlot = (index,value)=>setForm(current=>({...current,slots:current.slots.map((slot,i)=>i===index?value:slot)}));
  const addSlot = ()=>setForm(current=>({...current,slots:[...current.slots,freshSlot()]}));
  const removeSlot = (index)=>setForm(current=>({...current,slots:current.slots.filter((_,i)=>i!==index)}));
  const submit = (e) => {
    e.preventDefault();
    const slotStartTimes = form.slots;
    const result = createOffer({ title:form.title.trim(), category:form.category, level:form.level, duration:Number(form.duration), creditCost:Number(form.creditCost), description:form.description.trim(), slotStartTimes, icon:"BookOpen", color:"blue" });
    if (!result?.ok) { notify(result?.error || "Could not create the offer.", "error"); return; }
    setForm(blank()); setOpen(false); notify(result.message || "Offer created successfully.");
  };
  const finish = (booking) => { const result=completeSession(booking.id); if(!result?.ok) notify(result?.error||"Could not complete session.","error"); else notify(result.message||"Session completed. Your wallet has been updated."); };
  const learnerName = id=>members.find(m=>m.id===id)?.name||"Community learner";
  const offerTitle = id=>offers.find(o=>o.id===id)?.title||"Skill session";
  const minSlot = localDateTime(new Date(Date.now()+60*60*1000));
  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/70 p-5 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand-600 shadow-sm"><GraduationCap size={22}/></div><div><h3 className="font-display font-extrabold text-slate-900">Share what you know</h3><p className="mt-1 text-sm text-slate-600">Create an offer and help another student learn.</p></div></div><Button onClick={()=>{setForm(blank());setOpen(true);}}><Plus size={16}/> Create an offer</Button></div>
    <div className="grid gap-4 sm:grid-cols-3"><Card className="p-5"><p className="text-sm text-slate-500">Your offers</p><p className="mt-2 font-display text-3xl font-extrabold">{myOffers.length}</p></Card><Card className="p-5"><p className="text-sm text-slate-500">Bookings to manage</p><p className="mt-2 font-display text-3xl font-extrabold">{myBookings.filter(b=>b.status==="Booked").length}</p></Card><Card className="p-5"><p className="text-sm text-slate-500">Completed sessions</p><p className="mt-2 font-display text-3xl font-extrabold">{myBookings.filter(b=>b.status==="Completed").length}</p></Card></div>
    <Card className="p-5"><div className="mb-4 flex items-center gap-2"><BookOpen size={18} className="text-brand-600"/><h3 className="font-display font-extrabold">Your skill offers</h3></div>{myOffers.length ? <div className="grid gap-3 sm:grid-cols-2">{myOffers.map(offer=><div key={offer.id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-2"><p className="font-bold">{offer.title}</p><span className="rounded-full bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-700">{offer.openSlots} open</span></div><p className="mt-1 text-xs text-slate-500">{offer.category} · {offer.level} · {offer.duration} min</p><p className="mt-2 text-sm font-semibold text-slate-700">{offer.creditCost} credits per session</p></div>)}</div> : <EmptyState title="No offers from you yet" description="Create your first skill offer to share something you know." action={<Button onClick={()=>setOpen(true)}><Plus size={15}/> Create offer</Button>}/>}</Card>
    <Card className="p-5"><div className="mb-4 flex items-center gap-2"><Users size={18} className="text-brand-600"/><h3 className="font-display font-extrabold">Bookings on your offers</h3></div>{myBookings.length ? <div className="space-y-3">{myBookings.map(booking=>{const started=new Date(booking.startTime).getTime()<=Date.now();return <div key={booking.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-bold text-slate-900">{offerTitle(booking.offerId)}</h4><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${booking.status==="Booked"?"bg-blue-50 text-blue-700":booking.status==="Completed"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{booking.status}</span></div><p className="mt-1 text-sm text-slate-500">Learner: {learnerName(booking.learnerId)}</p><p className="mt-1 break-all font-mono text-[11px] text-slate-400">{booking.id}</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span className="flex items-center gap-1"><CalendarClock size={13}/>{formatDateTime(booking.startTime)}</span><span className="flex items-center gap-1"><Clock3 size={13}/>{booking.duration} min</span><span>{booking.creditCost} credits</span></div></div>{booking.status==="Booked"&&<button className="btn-primary shrink-0 text-xs" disabled={!started} title={!started?"Available after the scheduled start time":"Mark this session completed"} onClick={()=>finish(booking)}><CheckCircle2 size={14}/>{started?"Complete session":"Not started yet"}</button>}</div></div>})}</div> : <EmptyState title="No learner bookings yet" description="When someone books one of your offers, the session and learner details will appear here."/>}</Card>
    <Modal open={open} title="Create a skill offer" onClose={()=>setOpen(false)}>
      <form className="max-h-[75vh] space-y-4 overflow-y-auto pr-1" onSubmit={submit}>
        <FormField label="Skill title" id="offer-title"><input id="offer-title" className="field" value={form.title} onChange={e=>set("title",e.target.value)} placeholder="e.g. Intro to Python" required maxLength={70}/></FormField>
        <div className="grid gap-3 sm:grid-cols-2"><FormField label="Category" id="offer-category"><select id="offer-category" className="field" value={form.category} onChange={e=>set("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></FormField><FormField label="Experience level" id="offer-level"><select id="offer-level" className="field" value={form.level} onChange={e=>set("level",e.target.value)}>{["Beginner","Intermediate","Advanced"].map(x=><option key={x}>{x}</option>)}</select></FormField><FormField label="Duration" id="offer-duration"><select id="offer-duration" className="field" value={form.duration} onChange={e=>set("duration",e.target.value)}><option value="30">30 minutes</option><option value="60">60 minutes</option></select></FormField><FormField label="Credit cost (1–5)" id="offer-cost"><input id="offer-cost" className="field" type="number" min="1" max="5" step="1" value={form.creditCost} onChange={e=>set("creditCost",e.target.value)} required/></FormField></div>
        <FormField label="What will learners take away?" id="offer-description"><textarea id="offer-description" className="field min-h-20" value={form.description} onChange={e=>set("description",e.target.value)} placeholder="Describe what you will teach..." required maxLength={500}/></FormField>
        <div><div className="mb-2 flex items-center justify-between"><label className="field-label mb-0">Available time slots</label><button type="button" className="text-xs font-bold text-brand-700" onClick={addSlot}><Plus size={13} className="inline"/> Add slot</button></div><p className="mb-2 text-xs text-slate-400">Choose future times within the next 7 days. At least one is required.</p><div className="space-y-2">{form.slots.map((slot,index)=><div key={index} className="flex items-center gap-2"><input aria-label={`Time slot ${index+1}`} className="field" type="datetime-local" min={minSlot} value={slot} onChange={e=>setSlot(index,e.target.value)} required/><button type="button" aria-label="Remove slot" disabled={form.slots.length===1} onClick={()=>removeSlot(index)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"><Trash2 size={16}/></button></div>)}</div></div>
        <div className="flex gap-2 pt-1"><button type="button" className="btn-secondary flex-1" onClick={()=>setOpen(false)}>Cancel</button><button type="submit" className="btn-primary flex-1">Publish offer</button></div>
      </form>
    </Modal>
  </div>;
}
