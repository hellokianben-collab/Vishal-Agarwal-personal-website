import Link from "next/link";

export function Footer({
  name,
  tagline,
}: {
  name: string;
  tagline: string;
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/10 bg-[#030303]">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <div className="text-center sm:text-left">
          <div className="text-lg font-bold">
            {name}
            <span className="text-primary">.</span>
          </div>
          <p className="text-sm text-muted-foreground">{tagline}</p>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#about" className="hover:text-white">
            About
          </a>
          <a href="#pricing" className="hover:text-white">
            Pricing
          </a>
          <Link href="/book" className="hover:text-white">
            Book
          </Link>
          <Link href="/admin" className="hover:text-white">
            Admin
          </Link>
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-xs text-muted-foreground/60">
        © {year} {name}. All rights reserved.
      </div>
    </footer>
  );
}
