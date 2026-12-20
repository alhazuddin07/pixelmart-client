
import FeaturedCreators from "@/components/home/featured-creators";
import FeaturedProducts from "@/components/home/featured-products";
import HeroSection from "@/components/home/hero-section";
import TrendingProducts from "@/components/home/trending-products";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#05161A]">
      <HeroSection />

      <FeaturedProducts />

      <TrendingProducts />

      <FeaturedCreators />

    </main>
  );
}

