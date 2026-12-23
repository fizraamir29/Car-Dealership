import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/CarCard";
import { Deal, Gallery, Numbers, Title } from "@/components/CarPage";
import { Loan } from "@/components/Loan";
import { CARS, getCar, nameOf } from "@/lib/cars";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => CARS.map((c) => ({ slug: c.slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> { const c = getCar((await params).slug); return c ? { title: `${c.year} ${nameOf(c)}`, description: c.short } : {}; }
export default async function Page({ params }: P) {
  const c = getCar((await params).slug);
  if (!c) notFound();
  const near = CARS.filter((x) => x.slug !== c.slug).sort((a, b) => Math.abs(a.price - c.price) - Math.abs(b.price - c.price)).slice(0, 3);
  const spec: [string, string][] = [["Engine", c.engine], ["Gearbox", c.gearbox], ["Driven wheels", c.drive], ["Seats", String(c.seats)], ["Shape", c.body], ["Colour", c.colour]];
  return (
    <div className="car-page">
      <Gallery slug={c.slug} />
      <div className="car-main"><div><Title slug={c.slug} /><p className="lead">{c.short}</p><Numbers slug={c.slug} /><p>{c.story}</p><h2>What you get</h2><ul className="extras">{c.extras.map((e) => <li key={e}>{e}</li>)}</ul><dl className="spec">{spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div><Deal slug={c.slug} /></div>
      <section className="pay" id="pay"><h2>Pay monthly</h2><Loan slug={c.slug} /></section>
      <section className="near"><h2>Around the same price</h2><div className="grid">{near.map((x) => <CarCard key={x.slug} slug={x.slug} />)}</div></section>
    </div>
  );
}
