type Wanted = { city?: string; type?: string; budget?: number };
type Offered = { city: string; type: string; price: number };

/** Explainable rules: a listing that breaks any stated requirement is not a match. */
export function match(want: Wanted, p: Offered) {
  const reasons: string[] = [];
  const missing: string[] = [];
  if (!want.city) missing.push("city");
  else if (want.city.trim().toLowerCase() !== p.city.trim().toLowerCase()) return null;
  else reasons.push("same city");
  if (!want.type) missing.push("type");
  else if (want.type !== p.type) return null;
  else reasons.push("same type");
  if (!want.budget) missing.push("budget");
  else if (p.price > want.budget) return null;
  else reasons.push("asking price within budget");
  return reasons.length ? { reasons, missing } : null;
}
export const stages = ["discovered", "reviewed", "qualified", "assigned", "first contact drafted", "approved to contact", "contacted", "replied", "meeting booked", "proposal sent", "negotiating", "won", "lost", "nurture", "do-not-contact"];
