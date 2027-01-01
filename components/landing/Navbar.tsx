
import Link from "next/link";

const links = [
  { label: "Product", href: "/#platform" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#E7E5E4] bg-[#FAF9F6]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="KLYVOR home"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#059669] text-xl font-bold tracking-tight text-white">
            K
          </span>
          <span className="text-xl font-bold tracking-[-0.06em] text-[#1C1917]">
            KLYVOR
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#57534E] transition-colors hover:text-[#047857]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden px-2 py-2 text-sm font-semibold text-[#44403C] transition hover:text-[#047857] sm:inline-flex"
          >
            Sign in
          </Link>

          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-md bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            Get started
          </Link>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center gap-7 border-t border-[#E7E5E4] px-4 py-3 md:hidden"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-xs font-medium text-[#57534E] transition hover:text-[#047857]"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
