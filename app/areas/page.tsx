import Link from "next/link";
import Story from "../story";
export const metadata = { title: "Cities | Ogahq" };
const cities = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Enugu", "Benin City", "Uyo", "Kano", "Asaba"];
export default function Areas() {
  return (
    <Story eyebrow="Cities" title="Start with where life happens" intro="Pick a city to see published listings, or ask us to search there." cta={["Request a search", "/find-property"]} steps={[["Commute", "Test the journey at rush hour."], ["Services", "Ask residents about water, power and security."], ["Rainy season", "Check flooding and road access."]]}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{cities.map((c) => <Link key={c} href={`/?city=${encodeURIComponent(c)}#listings`} className="glass card p-4 font-semibold">{c} →</Link>)}</div>
    </Story>
  );
}
