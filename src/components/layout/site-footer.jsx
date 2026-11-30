export function SiteFooter() {
  return (
    <footer className="border-t border-[#e6e8e1] bg-white">
      <div className="container-shell flex flex-col justify-between gap-6 py-8 md:flex-row md:items-center">
        <div><p className="text-sm font-black tracking-[-.04em]">DIGITAL HEROES<span className="text-[#8aa93b]">.</span></p><p className="mt-1 text-xs text-[#858a81]">Print made personal.</p></div>
        <div className="flex flex-wrap gap-5 text-xs text-[#6f756b]"><a href="/products" className="hover:text-black">Products</a><a href="/#how-it-works" className="hover:text-black">How it works</a><a href="/admin" className="hover:text-black">Admin</a><a href="/dashboard" className="hover:text-black">Customer area</a></div>
        <p className="text-[10px] uppercase tracking-[.15em] text-[#969b91]">© 2026 Digital Heroes · Demo build</p>
      </div>
    </footer>
  );
}
