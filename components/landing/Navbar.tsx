
import Link from "next/link";
import Image from "next/image";

const links = [
  { label: "Product", href: "/#platform" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#E7E5E4]/80 bg-[#FAF9F6]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="KLYVOR home"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/klyvor-symbol.png"
            alt="KLYVOR"
            width={44}
            height={44}
            priority
            className="h-10 w-10 object-contain"
          />
          <span className="text-xl font-bold tracking-[-0.06em] text-[#1C1917]">
            KLYVOR
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden px-2 py-2 text-sm font-semibold text-[#44403C] transition hover:text-[#267653] sm:inline-flex"
          >
            Sign in
          </Link>

          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-lg bg-[#1C1917] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#292524]"
          >
            Get started
          </Link>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center gap-8 border-t border-[#E7E5E4]/70 px-4 py-3 md:hidden"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-xs font-medium text-[#57534E] transition hover:text-[#1C1917]"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
