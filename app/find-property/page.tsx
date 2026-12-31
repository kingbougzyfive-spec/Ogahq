import EnquiryForm from "../enquiry-form";

export default async function Find({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-3xl font-semibold">Find me a property</h1>
      <EnquiryForm propertyId={null} {...await searchParams} />
    </main>
  );
}
