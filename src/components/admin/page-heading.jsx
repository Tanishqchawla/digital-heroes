import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function PageHeading({eyebrow="WORKSPACE",title,description,action,href="#"}) {
 return <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-black tracking-[.18em] text-[#8aa93b]">{eyebrow}</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.06em] sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#777e72]">{description}</p></div>{action&&<Link href={href} className="inline-flex w-fit items-center gap-2 rounded-full bg-[#d8ff67] px-5 py-3 text-xs font-bold">{action}<ArrowUpRight size={15}/></Link>}</div>;
}
