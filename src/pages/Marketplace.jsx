import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, CalendarClock, Coins, CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SkillCard } from "../components/marketplace/SkillCard";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { formatDateTime } from "../utils/dateUtils";

export function Marketplace({ notify, navigate }) {
  const app = useApp();
  const { offers, members, activeMember, getOfferSlots, bookSession } = app;
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [level, setLevel] = useState("All levels");
  const [sort, setSort] = useState("featured");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const categories = ["All categories", ...new Set(offers.map((o) => o.category))];
  const visibleOffers = useMemo(() => app.filterOffers({ query: search, category, level, sortBy: sort }), [app, search, category, level, sort]);
  const availableSlots = selectedOffer ? getOfferSlots(selectedOffer.id).filter((slot) => !slot.bookingId && new Date(slot.startTime) > new Date()) : [];
  const openBooking = (offer) => { if (offer.mentorId === activeMember.id) return; setSelectedOffer(offer); setSelectedSlot(""); setBookingId(""); setConfirm(false); };
  const closeBooking = () => { setSelectedOffer(null); setSelectedSlot(""); setConfirm(false); };
  const submitBooking = () => {
    const result = bookSession(selectedOffer.id, selectedSlot);
    if (!result?.ok) { notify(result?.error || "Booking could not be completed.", "error"); setConfirm(false); return; }
    setBookingId(result.booking?.id || result.bookingId || ""); setConfirm(false); notify(result.message || "Session booked successfully.");
  };

  return <div>
    <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-brand-600 p-5 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div><div className="flex items-center gap-2 text-blue-200"><Sparkles size={15}/><span className="text-xs font-bold uppercase tracking-wider">Skill discovery</span></div><h3 className="mt-2 font-display text-xl font-extrabold sm:text-2xl">Learn something from your community.</h3><p className="mt-1 text-sm text-blue-100">Trade knowledge, not money. Every session has a clear credit cost.</p></div>
      <div className="rounded-xl bg-white/10 px-4 py-3 text-sm"><span className="block text-xs text-blue-100">Browsing as</span><strong>{activeMember.name}</strong><span className="mt-1 block text-xs text-blue-100">{activeMember.balance} credits available</span></div>
    </div>
    <div className="mb-5 grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
      <label className="relative"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-10" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search skills or mentors..." aria-label="Search skills or mentors"/></label>
      <select className="field" value={category} onChange={(e)=>setCategory(e.target.value)} aria-label="Filter by category">{categories.map(c=><option key={c}>{c}</option>)}</select>
      <select className="field" value={level} onChange={(e)=>setLevel(e.target.value)} aria-label="Filter by level">{["All levels","Beginner","Intermediate","Advanced"].map(x=><option key={x}>{x}</option>)}</select>
      <select className="field" value={sort} onChange={(e)=>setSort(e.target.value)} aria-label="Sort offers"><option value="featured">Sort: Featured</option><option value="cost-asc">Lowest credits</option><option value="cost-desc">Highest credits</option><option value="rating-desc">Top rated</option><option value="rating-asc">Lowest rated</option></select>
    </div>
    <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold text-slate-600">{visibleOffers.length} skills to explore</p><span className="flex items-center gap-1 text-xs text-slate-400"><SlidersHorizontal size={13}/> Combined filters</span></div>
    {visibleOffers.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleOffers.map((offer)=><SkillCard key={offer.id} offer={offer} mentorName={members.find((m)=>m.id===offer.mentorId)?.name || "Community mentor"} currentMemberId={activeMember.id} onBook={()=>openBooking(offer)}/>)}</div> : <div className="panel"><EmptyState title="No skills match those filters" description="Try another search term or clear one of the filters."/></div>}

    <Modal open={!!selectedOffer} title={bookingId ? "Booking confirmed" : confirm ? "Confirm your booking" : "Choose a session time"} onClose={closeBooking}>
      {selectedOffer && <div className="space-y-4">
        {bookingId ? <div className="text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={25}/></div><h4 className="mt-3 font-display text-lg font-extrabold">You're booked.</h4><p className="mt-1 text-sm text-slate-500">Your booking ID</p><p className="mt-2 break-all rounded-xl bg-slate-50 p-3 font-mono text-sm font-bold">{bookingId}</p><p className="mt-3 text-sm text-slate-500">You can manage this session in My Sessions.</p><button className="btn-primary mt-4 w-full" onClick={()=>{closeBooking();navigate("sessions");}}>Go to My Sessions</button></div> : <>
          <div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">{selectedOffer.title}</h4><p className="mt-1 text-sm text-slate-500">{members.find(m=>m.id===selectedOffer.mentorId)?.name} · {selectedOffer.duration} minutes</p><div className="mt-3 flex items-center gap-2 text-sm font-semibold text-brand-700"><Coins size={16}/>{selectedOffer.creditCost} credits</div></div>
          {!confirm ? <><label className="block"><span className="field-label">Available time slots</span><div className="max-h-60 space-y-2 overflow-y-auto">{availableSlots.length ? availableSlots.map(slot=><label key={slot.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${selectedSlot===slot.id?"border-brand-500 bg-brand-50":"border-slate-200"}`}><input type="radio" name="slot" checked={selectedSlot===slot.id} onChange={()=>setSelectedSlot(slot.id)}/><CalendarClock size={16} className="text-brand-600"/><span>{formatDateTime(slot.startTime)}</span></label>) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No future slots are available for this offer.</p>}</div></label><div className="flex justify-end"><button className="btn-primary" disabled={!selectedSlot} onClick={()=>setConfirm(true)}>Review booking</button></div></> : <><div className="rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm"><p className="font-semibold text-slate-800">{formatDateTime(availableSlots.find(s=>s.id===selectedSlot)?.startTime)}</p><p className="mt-1 text-slate-600">{selectedOffer.duration} minute session · {selectedOffer.creditCost} credits</p><p className="mt-2 text-xs text-slate-500">Credits will be deducted and held in escrow until the mentor completes the session.</p></div><div className="flex gap-2"><button className="btn-secondary flex-1" onClick={()=>setConfirm(false)}>Back</button><button className="btn-primary flex-1" onClick={submitBooking}>Confirm & book</button></div></>}
        </>}
      </div>}
    </Modal>
  </div>;
}
