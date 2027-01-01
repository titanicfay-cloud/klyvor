
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import PlatformOverview from "@/components/landing/PlatformOverview";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <PlatformOverview />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}
