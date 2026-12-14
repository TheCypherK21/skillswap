import { LayoutDashboard, Store, Wallet, CalendarDays, GraduationCap } from "lucide-react";

const items = [
  { id:"marketplace", label:"Marketplace", icon:Store },
  { id:"wallet", label:"Wallet", icon:Wallet },
  { id:"sessions", label:"My Sessions", icon:CalendarDays },
  { id:"mentor", label:"Mentor Desk", icon:GraduationCap },
];

export function Navbar({ activePage, onNavigate }) {
  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onNavigate(id)} aria-current={activePage === id ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${activePage === id ? "bg-brand-50 text-brand-700" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}>
            <Icon size={17}/>{label}
          </button>
        ))}
      </div>
    </nav>
  );
}