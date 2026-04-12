import HeroSlider from "../components/home/HeroSlider";
import CategorySection from "../components/home/CategorySection";
import FeaturedProducts from "../components/home/FeaturedProducts";
import DealsSection from "../components/home/DealsSection";
import PromoBanners from "../components/home/PromoBanners";
import BrandsSection from "../components/home/BrandsSection";
import NewsletterSection from "../components/home/NewsletterSection";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <CategorySection />
      <PromoBanners />
      <FeaturedProducts />
      <DealsSection />
      <BrandsSection />
      <NewsletterSection />
    </>
  );
}
