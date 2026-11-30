import { ArrowUpRight } from "lucide-react";

const tones = ["bg-[#e9f0dc]", "bg-[#e8e9ef]", "bg-[#f1e9dd]", "bg-[#e6eeec]", "bg-[#f0e7e9]", "bg-[#ecebe3]"];

export function DivisionCard({ division, index }) {
  const Icon = division.icon;
  return (
    <a href={`/products?division=${division.slug}`} className={`group relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-2xl border border-[#e6e8e1] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${tones[(index - 1) % tones.length]}`}>
      <div className="flex items-start justify-between"><span className="eyebrow text-[#777d70]">0{index} / Division</span><span className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/70 transition group-hover:bg-[#171c16] group-hover:text-white"><ArrowUpRight size={17}/></span></div>
      <div className="relative z-10"><Icon size={27} strokeWidth={1.5}/><h3 className="mt-5 text-2xl font-semibold tracking-[-.05em]">{division.name}</h3><p className="mt-2 max-w-[250px] text-xs leading-5 text-[#6f756b]">{division.description}</p></div>
      <div className="pointer-events-none absolute -bottom-10 -right-6 opacity-[.07] transition duration-500 group-hover:rotate-[-12deg] group-hover:scale-110"><Icon size={190} strokeWidth={1}/></div>
    </a>
  );
}
