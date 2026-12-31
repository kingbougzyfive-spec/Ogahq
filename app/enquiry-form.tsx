import { sendEnquiry } from "./actions";
const field = "mt-1 block w-full rounded border border-line bg-transparent p-3";

export default function EnquiryForm({ propertyId, sent, error }: { propertyId: string | null; sent?: string; error?: string }) {
  if (sent) return <p role="status" className="mt-6">Received. Your reference is {sent}.</p>;
  return (
    <form action={sendEnquiry.bind(null, propertyId)} className="mt-6 space-y-4">
      {error && <p role="alert">Not sent. Check every field, or try again later.</p>}
      <label className="block">Name<input name="name" required maxLength={80} className={field} /></label>
      <label className="block">Email or phone<input name="contact" required minLength={7} maxLength={120} className={field} /></label>
      {!propertyId && (
        <>
          <label className="block">City<input name="city" maxLength={60} className={field} /></label>
          <label className="block">Looking to<select name="type" className={field}><option value="">Not sure</option><option>buy</option><option>rent</option><option>land</option><option>commercial</option></select></label>
          <label className="block">Maximum budget (₦)<input name="budget" type="number" min={1} className={field} /></label>
        </>
      )}
      <label className="block">{propertyId ? "Message" : "Area, size, features and timeline"}<textarea name="message" required maxLength={1500} rows={5} className={field} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex gap-2"><input type="checkbox" name="consent" required /> You may contact me about this request.</label>
      <button className="rounded bg-accent px-4 py-3 text-paper">Send</button>
    </form>
  );
}
