import { useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { Navbar } from "./components/layout/Navbar";
import { HeroHeader } from "./components/layout/HeroHeader";
import { Marketplace } from "./pages/Marketplace";
import { Wallet } from "./pages/Wallet";
import { MySessions } from "./pages/MySessions";
import { MentorDesk } from "./pages/MentorDesk";
import { Dashboard } from "./pages/Dashboard";
import { Toast } from "./components/common/Toast";
import { Modal } from "./components/common/Modal";
import { useApp } from "./context/AppContext";
import { RotateCcw } from "lucide-react";

const pageTitles = { dashboard:"Your learning space", marketplace:"Explore skills", wallet:"Your credit wallet", sessions:"Your sessions", mentor:"Mentor desk" };
export default function App() {
  const [activePage, setActivePage] = useState("marketplace");
  const [toast, setToast] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const { resetDemo } = useApp();
  const notify = (message, type = "success") => { setToast({ message, type, id: Date.now() }); window.setTimeout(() => setToast(null), 3200); };
  const doReset = () => { const result=resetDemo(); if(!result?.ok) notify(result?.error||"Could not reset demo.","error"); else {notify("Demo data has been reset.");setActivePage("marketplace");} setResetOpen(false); };
  const props = { notify, navigate: setActivePage };
  const renderPage = () => { switch(activePage) { case "dashboard": return <Dashboard {...props}/>; case "wallet": return <Wallet {...props}/>; case "sessions": return <MySessions {...props}/>; case "mentor": return <MentorDesk {...props}/>; default: return <Marketplace {...props}/>; } };
  return <AppShell>
    <HeroHeader/>
    <Navbar activePage={activePage} onNavigate={setActivePage}/>
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-7 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">YOUR SKILLS, YOUR COMMUNITY</p><h2 className="page-title">{pageTitles[activePage]}</h2></div><button onClick={()=>setResetOpen(true)} className="btn-secondary text-xs"><RotateCcw size={14}/> Reset demo</button></div>
      {renderPage()}
    </main>
    <Modal open={resetOpen} title="Reset all demo data?" onClose={()=>setResetOpen(false)}><div className="space-y-4"><p className="text-sm leading-6 text-slate-600">This restores the original demo members, offers, slots, balances and transaction history. Any bookings or offers created in this session will be lost.</p><div className="flex gap-2"><button className="btn-secondary flex-1" onClick={()=>setResetOpen(false)}>Keep my data</button><button className="btn-primary flex-1 bg-rose-600 hover:bg-rose-700" onClick={doReset}>Reset demo data</button></div></div></Modal>
    <Toast toast={toast}/>
  </AppShell>;
}
