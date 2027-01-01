import Link from "next/link";

type Props = { eyebrow: string; title: string; intro: string; steps: [string, string][]; cta: [string, string]; children?: React.ReactNode };

export default function Story({ eyebrow, title, intro, steps, cta, children }: Props) {
  return (
    <main className="home mx-auto max-w-5xl space-y-8 px-4 py-8">
      <section className="glass p-6 md:p-10">
        <p className="text-sm font-semibold text-accent">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted">{intro}</p>
        <Link href={cta[1]} className="mt-5 inline-block rounded-full bg-accent px-5 py-3 text-paper">{cta[0]}</Link>
      </section>
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map(([name, text], i) => <li key={name} className="glass card p-5"><span className="text-2xl font-bold text-accent">{i + 1}</span><h2 className="mt-1 font-bold">{name}</h2><p className="mt-2 text-sm text-muted">{text}</p></li>)}
      </ol>
      {children}
    </main>
  );
}
