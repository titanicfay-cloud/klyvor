
import Image from "next/image";
import Link from "next/link";

const links = [
  { label: "About", href: "/about" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
];

export default function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-[#0B1020]/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-3 sm:px-8 sm:py-4">
        <Link
          href="/"
          aria-label="KLYVOR home"
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8]"
        >
          <Image
            src="/klyvor-symbol.png"
            alt="KLYVOR"
            width={100}
            height={100}
            priority
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full items-center justify-center gap-6 sm:order-none sm:w-auto sm:gap-7"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BBD8] sm:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-medium text-slate-300 transition-colors hover:text-white sm:text-sm"
          >
            Sign in
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-[#00BBD8] px-4 py-2.5 text-xs font-semibold text-[#07131D] transition-colors hover:bg-[#35D3E8] sm:px-5 sm:text-sm"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
