
import FeaturedProducts from "@/components/home/featured-products";
import HeroSection from "@/components/home/hero-section";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#05161A]">
      <HeroSection />
      <FeaturedProducts />
    </main>
  );
}

