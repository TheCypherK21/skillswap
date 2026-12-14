import { ArrowDownLeft, ArrowUpRight, History, Wallet as WalletIcon, Coins, TrendingUp, TrendingDown } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card } from "../components/common/Card";
import { EmptyState } from "../components/common/EmptyState";
import { formatDateTime } from "../utils/dateUtils";

const typeStyle = { Booking: "bg-rose-50 text-rose-700", Refund: "bg-emerald-50 text-emerald-700", Earning: "bg-blue-50 text-blue-700" };
export function Wallet() {
  const { activeMember, getTransactions } = useApp();
  const transactions = getTransactions(activeMember.id);
  const earned = transactions.filter(t=>t.type==="Earning").reduce((sum,t)=>sum+t.amount,0);
  const spent = Math.abs(transactions.filter(t=>t.type==="Booking").reduce((sum,t)=>sum+t.amount,0));
  const refund = transactions.filter(t=>t.type==="Refund").reduce((sum,t)=>sum+t.amount,0);
  return <div className="space-y-5">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="overflow-hidden bg-slate-950 p-5 text-white sm:col-span-2"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-300">Available balance</span><WalletIcon className="text-blue-300" size={20}/></div><p className="mt-4 font-display text-5xl font-extrabold">{activeMember.balance}</p><p className="mt-1 text-sm text-slate-400">credits · {activeMember.name}</p><div className="mt-5 border-t border-white/10 pt-3 text-xs text-slate-400">Starting allocation: {activeMember.initialCredits} credits</div></Card>
      <Card className="p-5"><div className="flex items-center gap-2 text-emerald-600"><TrendingUp size={17}/><span className="text-sm font-semibold">Total earned</span></div><p className="mt-4 font-display text-3xl font-extrabold text-slate-900">+{earned}</p><p className="mt-1 text-xs text-slate-400">From completed teaching</p></Card>
      <Card className="p-5"><div className="flex items-center gap-2 text-rose-600"><TrendingDown size={17}/><span className="text-sm font-semibold">Total spent</span></div><p className="mt-4 font-display text-3xl font-extrabold text-slate-900">{spent}</p><p className="mt-1 text-xs text-slate-400">{refund} credits refunded</p></Card>
    </div>
    <Card className="p-5 sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><History size={18} className="text-brand-600"/><h3 className="font-display font-extrabold">Transaction history</h3></div><span className="text-xs text-slate-400">{transactions.length} records</span></div>
      {transactions.length ? <div className="divide-y divide-slate-100">{transactions.map((txn)=><div key={txn.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><div className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${typeStyle[txn.type] || "bg-slate-100 text-slate-600"}`}>{txn.type==="Booking"?<ArrowUpRight size={17}/>:<ArrowDownLeft size={17}/>}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-slate-800">{txn.description || txn.type}</p><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${typeStyle[txn.type] || "bg-slate-100 text-slate-600"}`}>{txn.type}</span></div><p className="mt-1 text-xs text-slate-400">{formatDateTime(txn.timestamp)} · Booking {txn.bookingId}</p></div></div><p className={`pl-12 font-display text-lg font-extrabold sm:pl-0 ${txn.amount<0?"text-rose-600":"text-emerald-600"}`}>{txn.amount>0?"+":""}{txn.amount} credits</p></div>)}</div> : <EmptyState title="No transactions yet" description="Bookings, refunds and teaching earnings will appear here as you use SkillSwap."/>}
    </Card>
  </div>;
}
