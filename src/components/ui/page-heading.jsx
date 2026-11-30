export function PageHeading({ eyebrow, title, description }) {
  return <div className="mb-8"><p className="eyebrow text-[#8aa93b]">{eyebrow}</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.06em]">{title}</h1>{description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777c73]">{description}</p>}</div>;
}
