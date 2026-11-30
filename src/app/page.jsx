import { ArrowDownRight, ArrowUpRight, BadgeCheck, Boxes, Layers3, Printer, ShieldCheck, Sparkles, Truck, Bike, Flag, Award, Stamp, CircleDot } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DivisionCard } from "@/components/products/division-card";

const divisions = [
  { slug: "labels-stickers", name: "Labels & Stickers", description: "Custom shapes, finishes and runs for brands that stand out.", icon: Layers3 },
  { slug: "race-event-numbers", name: "Race & Event Numbers", description: "Clear, durable race numbers made for event day.", icon: Flag },
  { slug: "mtb-boards", name: "MTB Boards", description: "Ride-ready number boards and custom bike graphics.", icon: Bike },
  { slug: "stamps", name: "Stamps", description: "Reliable custom stamps for everyday business use.", icon: Stamp },
  { slug: "trophies", name: "Trophies", description: "Personalised awards for moments worth celebrating.", icon: Award },
  { slug: "laser-cut-work", name: "Laser-cut Work", description: "Precision-cut pieces, signage and custom details.", icon: CircleDot }
];

const steps = [
  { number: "01", title: "Configure", description: "Choose dimensions, material and quantity.", icon: Boxes },
  { number: "02", title: "Create", description: "Design in the browser or upload artwork.", icon: Layers3 },
  { number: "03", title: "Approve", description: "Review your proof before production.", icon: BadgeCheck },
  { number: "04", title: "Receive", description: "Track the job through to completion.", icon: Truck }
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="container-shell pt-14 pb-16 md:pt-24 md:pb-24">
          <div className="grid items-end gap-12 lg:grid-cols-[1.15fr_.85fr]">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dfe3d7] bg-white px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[#8dbb25]" />
                <span className="eyebrow !tracking-[.14em]">Your ideas. Print-ready.</span>
              </div>
              <h1 className="display-title max-w-[760px] text-6xl font-semibold md:text-8xl">
                Make it.<br /><span className="text-[#8aa93b]">Print it.</span><br />Own it.
              </h1>
              <p className="mt-8 max-w-lg text-base leading-7 text-[#666d62] md:text-lg">
                Custom print, without the back-and-forth. Configure your product, create your artwork and get it production-ready — all in one place.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#divisions" className="inline-flex items-center gap-3 rounded-full bg-[#171c16] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#343d2e]">Explore products <ArrowUpRight size={17} /></a>
                <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-full border border-[#dfe3d7] bg-white px-6 py-4 text-sm font-semibold hover:border-[#171c16]">How it works <ArrowDownRight size={17} /></a>
              </div>
              <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-[#747a70]">
                <span className="flex items-center gap-2"><BadgeCheck size={15}/> Live pricing</span>
                <span className="flex items-center gap-2"><ShieldCheck size={15}/> Proof approval</span>
                <span className="flex items-center gap-2"><Printer size={15}/> Print-ready output</span>
              </div>
            </div>
            <div className="surface-grid relative min-h-[360px] overflow-hidden rounded-[28px] border border-[#e5e8df] bg-[#eef0e8] p-7 md:min-h-[470px]">
              <div className="absolute right-7 top-7 rounded-full bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em]">Studio / 001</div>
              <div className="absolute left-8 top-20 h-52 w-52 rotate-[-12deg] rounded-[28px] border border-[#d8ddcf] bg-white p-5 shadow-[0_22px_55px_rgba(0,0,0,.08)] md:left-16 md:top-24">
                <div className="flex h-full flex-col justify-between rounded-[18px] bg-[#d8ff67] p-4">
                  <span className="eyebrow">DH / Original</span>
                  <div><p className="text-4xl font-black leading-none tracking-[-.08em]">MAKE<br/>GOOD<br/>THINGS.</p><p className="mt-3 text-[9px] font-bold uppercase tracking-widest">Designed to be made</p></div>
                  <span className="text-[9px] font-bold tracking-widest">PRINT SERIES — 01</span>
                </div>
              </div>
              <div className="absolute bottom-10 right-7 w-44 rotate-[9deg] rounded-2xl border border-[#d8ddcf] bg-white p-3 shadow-[0_22px_55px_rgba(0,0,0,.10)] md:right-12 md:w-52">
                <div className="rounded-xl bg-[#222820] p-4 text-white">
                  <span className="eyebrow text-[#d8ff67]">Race / 2026</span>
                  <div className="my-4 text-7xl font-black leading-none tracking-[-.09em]">027</div>
                  <div className="h-1 w-full bg-[#d8ff67]"/>
                  <p className="mt-3 text-[9px] uppercase tracking-[.2em]">Built for the finish</p>
                </div>
              </div>
              <div className="absolute bottom-7 left-7 flex items-center gap-2 rounded-full border border-[#dfe3d7] bg-white/90 px-3 py-2 text-[10px] font-bold uppercase tracking-wider"><Sparkles size={13}/> From screen to production</div>
            </div>
          </div>
        </section>

        <section id="divisions" className="border-y border-[#e6e8e1] bg-white py-16 md:py-20">
          <div className="container-shell">
            <div className="mb-9 flex items-end justify-between gap-6">
              <div><p className="eyebrow text-[#8aa93b]">Explore the range / 06 divisions</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.05em] md:text-5xl">One platform.<br className="md:hidden"/> Six ways to make.</h2></div>
              <p className="hidden max-w-xs text-sm leading-6 text-[#777c73] md:block">A flexible catalogue built around what you need to make — not endless product variants.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {divisions.map((division, index) => <DivisionCard key={division.slug} division={division} index={index + 1}/>)}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="container-shell py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <div><p className="eyebrow text-[#8aa93b]">A better way to print</p><h2 className="mt-3 text-4xl font-semibold tracking-[-.06em] md:text-6xl">From your idea<br/>to our floor.</h2><p className="mt-5 max-w-sm text-sm leading-6 text-[#777c73]">A clear process keeps your artwork, approvals and production details connected from start to finish.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {steps.map(({ number, title, description, icon: Icon }) => (
                <div key={number} className="rounded-2xl border border-[#e6e8e1] bg-white p-6">
                  <div className="flex items-center justify-between"><span className="eyebrow text-[#8aa93b]">{number} / 04</span><Icon size={19} strokeWidth={1.6}/></div>
                  <h3 className="mt-10 text-xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#777c73]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container-shell pb-20">
          <div className="flex flex-col justify-between gap-6 rounded-[28px] bg-[#171c16] p-8 text-white md:flex-row md:items-center md:p-12">
            <div><p className="eyebrow text-[#d8ff67]">Ready when you are</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.05em] md:text-5xl">Let’s make something<br/>worth keeping.</h2></div>
            <a href="#divisions" className="inline-flex w-fit items-center gap-3 rounded-full bg-[#d8ff67] px-6 py-4 text-sm font-bold text-[#171c16] hover:bg-white">Start a project <ArrowUpRight size={17}/></a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
