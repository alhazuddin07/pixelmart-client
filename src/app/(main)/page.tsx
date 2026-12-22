
import CustomerReviews from "@/components/home/customer-reviews";
import FeaturedCreators from "@/components/home/featured-creators";
import FeaturedProducts from "@/components/home/featured-products";
import HeroSection from "@/components/home/hero-section";
import PopularCategories from "@/components/home/popular-categories";
import TrendingProducts from "@/components/home/trending-products";
import WhyChoosePixelMart from "@/components/home/why-choose-pixelmart";
import FAQS from "@/components/home/faqs";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#05161A]">
      <HeroSection />

      <FeaturedProducts />

      <TrendingProducts />

      <FeaturedCreators />

      <WhyChoosePixelMart />

      <CustomerReviews />

      <PopularCategories />

      <FAQS />

    </main>
  );
}

