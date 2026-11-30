import Link from "next/link";
import { divisions } from "@/config/catalog";
import { DivisionCard } from "@/components/products/division-card";
import { PageHeading } from "@/components/ui/page-heading";
export default function ProductsPage() {
  return <main className="container-shell py-12"><PageHeading eyebrow="Product catalogue" title="Find your format" description="Choose a division to explore configurable print products."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{divisions.map((division, index) => <DivisionCard key={division.slug} division={division} index={index + 1}/>)}</div><Link href="/" className="mt-8 inline-flex text-sm font-bold underline underline-offset-4">Back home</Link></main>;
}
