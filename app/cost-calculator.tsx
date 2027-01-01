"use client";
import { useState } from "react";
const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export default function CostCalculator({ price }: { price: number }) {
  const [agency, setAgency] = useState(0);
  const [legal, setLegal] = useState(0);
  const [other, setOther] = useState(0);
  const rows: [string, number, (n: number) => void][] = [["Agency fee %", agency, setAgency], ["Legal fee %", legal, setLegal], ["Other costs ₦", other, setOther]];
  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold">Total cost estimate</h2>
      <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
        {rows.map(([label, value, set]) => <label key={label}>{label}<input type="number" min={0} value={value || ""} onChange={(e) => set(Math.max(0, Number(e.target.value)))} className="mt-1 w-full p-2" /></label>)}
      </div>
      <p className="mt-3 text-lg font-bold" aria-live="polite">{naira(price * (1 + (agency + legal) / 100) + other)}</p>
      <p className="text-sm text-muted">Asking price plus the figures you enter. Confirm every fee with the advertiser.</p>
    </section>
  );
}
