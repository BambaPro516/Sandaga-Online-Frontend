import HeroSlider from "../components/home/HeroSlider";
import CategorySection from "../components/home/CategorySection";
import FeaturedProducts from "../components/home/FeaturedProducts";
import DealsSection from "../components/home/DealsSection";
import PromoBanners from "../components/home/PromoBanners";
import BrandsSection from "../components/home/BrandsSection";
import NewsletterSection from "../components/home/NewsletterSection";
import Seo from "../components/seo/Seo";

export default function HomePage() {
  return (
    <>
      <Seo path="/" />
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
