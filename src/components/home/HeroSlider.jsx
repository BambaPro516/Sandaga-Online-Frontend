import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import { useLang } from '../../context/LanguageContext'

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const { t } = useLang()

  const banners = [
    {
      id: 1,
      title: t('newSeasonArrivals'),
      subtitle: t('heroSubtitle1'),
      buttonText: t('shopNow'),
      image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&h=400&fit=crop',
    },
    {
      id: 2,
      title: t('upTo40OffBanner'),
      subtitle: t('heroSubtitle2'),
      buttonText: t('exploreDeals'),
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=400&fit=crop',
    },
    {
      id: 3,
      title: t('gamingParadise'),
      subtitle: t('heroSubtitle3'),
      buttonText: t('gameOn'),
      image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&h=400&fit=crop',
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  const prev = () => setCurrent(i => (i - 1 + banners.length) % banners.length)
  const next = () => setCurrent(i => (i + 1) % banners.length)

  return (
    <section className="relative overflow-hidden bg-gray-100 dark:bg-gray-800">
      <div className="relative h-[300px] sm:h-[400px] md:h-[500px]">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-700 ${
              index === current ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
            }`}
          >
            <div className="absolute inset-0">
              <img
                src={banner.image}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            </div>
            <div className="relative h-full container mx-auto px-4 flex items-center">
              <div className="max-w-lg text-white">
                <p className="text-sm sm:text-base font-medium text-primary mb-2 tracking-wider uppercase">
                  {banner.subtitle}
                </p>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
                  {banner.title}
                </h1>
                <Link to="/shop">
                  <Button size="lg">{banner.buttonText}</Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-700 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded-full shadow-lg hover:bg-white dark:hover:bg-gray-700 transition-colors"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              index === current ? 'bg-primary w-7' : 'bg-white/60'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
