
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import PlatformOverview from "@/components/landing/PlatformOverview";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1020] text-white">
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
