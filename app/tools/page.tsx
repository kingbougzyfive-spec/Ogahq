import Story from "../story";
import Calculators from "./calculators";
export const metadata = { title: "Property planning tools | Ogahq" };
export default function Tools() {
  return <Story eyebrow="Planning tools" title="Know your numbers before you search" intro="Work out how long saving will take and what a loan could cost each month." cta={["Search listings", "/#listings"]} steps={[["Save", "Set a target with fees included."], ["Borrow carefully", "Compare written lender terms."], ["Keep a buffer", "Leave money for repairs and surprises."]]}><Calculators /></Story>;
}
