
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E7E5E4] bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pb-7 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="KLYVOR home"
              className="inline-flex items-center gap-2.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#059669] text-xl font-bold text-white">
                K
              </span>
              <span className="text-xl font-bold tracking-[-0.06em] text-[#1C1917]">
                KLYVOR
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-[#78716C]">
              A connected professional workspace for managing projects,
              clients and the business behind your work.
            </p>

            <p className="mt-4 text-xs font-semibold tracking-wide text-[#57534E]">
              BEYOND WHAT'S POSSIBLE.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-16 gap-y-8">
            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#292524]">
                Explore
              </h3>
              <div className="flex flex-col gap-3">
                <Link href="/#platform" className="text-sm text-[#78716C] hover:text-[#047857]">
                  Product
                </Link>
                <Link href="/how-it-works" className="text-sm text-[#78716C] hover:text-[#047857]">
                  How it works
                </Link>
                <Link href="/pricing" className="text-sm text-[#78716C] hover:text-[#047857]">
                  Pricing
                </Link>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#292524]">
                Support
              </h3>
              <div className="flex flex-col gap-3">
                <Link href="/help" className="text-sm text-[#78716C] hover:text-[#047857]">
                  Help Centre
                </Link>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#292524]">
                Legal
              </h3>
              <div className="flex flex-col gap-3">
                <Link href="/privacy" className="text-sm text-[#78716C] hover:text-[#047857]">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="text-sm text-[#78716C] hover:text-[#047857]">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[#E7E5E4] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#78716C]">
            © {currentYear} KLYVOR. All rights reserved.
          </p>
          <p className="text-xs text-[#78716C]">
            Built for the way you work.
          </p>
        </div>
      </div>
    </footer>
  );
}
