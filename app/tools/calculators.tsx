"use client";
import { useState } from "react";
const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

function Field({ label, set }: { label: string; set: (n: number) => void }) {
  return <label className="block text-sm">{label}<input type="number" min={0} onChange={(e) => set(Math.max(0, Number(e.target.value)))} className="glass mt-1 w-full p-3" /></label>;
}

export default function Calculators() {
  const [target, setTarget] = useState(0), [saved, setSaved] = useState(0), [monthly, setMonthly] = useState(0);
  const [loan, setLoan] = useState(0), [rate, setRate] = useState(0), [years, setYears] = useState(0);
  const [cost, setCost] = useState(0), [rent, setRent] = useState(0), [expenses, setExpenses] = useState(0), [vacant, setVacant] = useState(0);
  const gross = cost ? (rent / cost) * 100 : 0;
  const net = cost ? ((rent * (1 - Math.min(vacant, 12) / 12) - expenses) / cost) * 100 : 0;
  const r = rate / 1200, n = years * 12;
  const payment = !loan || !n ? 0 : r ? (loan * r) / (1 - (1 + r) ** -n) : loan / n;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <section className="glass space-y-3 p-5"><h2 className="font-bold">Savings planner</h2><Field label="Target ₦" set={setTarget} /><Field label="Already saved ₦" set={setSaved} /><Field label="Monthly saving ₦" set={setMonthly} />
        <p className="font-bold" aria-live="polite">{target && target <= saved ? "Target reached" : target && monthly ? `${Math.ceil((target - saved) / monthly)} months` : "Enter your figures"}</p></section>
      <section className="glass space-y-3 p-5"><h2 className="font-bold">Loan repayment estimate</h2><Field label="Loan amount ₦" set={setLoan} /><Field label="Yearly interest %" set={setRate} /><Field label="Years" set={setYears} />
        <p className="font-bold" aria-live="polite">{payment ? `${naira(payment)} a month` : "Enter your figures"}</p><p className="text-sm text-muted">An estimate, not a loan offer. Lender fees are not included.</p></section>
      <section className="glass space-y-3 p-5 md:col-span-2"><h2 className="font-bold">Rental yield estimate</h2><div className="grid gap-3 sm:grid-cols-2"><Field label="Total purchase cost ₦" set={setCost} /><Field label="Yearly rent ₦" set={setRent} /><Field label="Yearly expenses and maintenance ₦" set={setExpenses} /><Field label="Empty months a year" set={setVacant} /></div>
        <p className="font-bold" aria-live="polite">Gross {gross.toFixed(1)}% · Net {net.toFixed(1)}%</p><p className="text-sm text-muted">Based only on your assumptions. Returns are not guaranteed.</p></section>
    </div>
  );
}
