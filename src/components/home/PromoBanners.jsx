import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useLang } from '../../context/LanguageContext'

export default function PromoBanners() {
  const { t } = useLang()

  const promos = [
    {
      title: t('smartWatches'),
      subtitle: t('startingAt'),
      bg: 'bg-gradient-to-br from-primary to-secondary',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
    },
    {
      title: t('premiumAudio'),
      subtitle: t('upTo40Off'),
      bg: 'bg-gradient-to-br from-navy to-navy-light',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop',
    },
    {
      title: t('laptopsAndPCs'),
      subtitle: t('newCollection'),
      bg: 'bg-gradient-to-br from-accent to-warning',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=300&fit=crop',
    },
  ]

  return (
    <section className="py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {promos.map((promo, i) => (
            <Link
              key={i}
              to="/shop"
              className={`${promo.bg} rounded-xl p-6 text-white flex items-center justify-between overflow-hidden group hover:shadow-xl transition-shadow`}
            >
              <div>
                <p className="text-sm opacity-90">{promo.subtitle}</p>
                <h3 className="text-xl font-bold mt-1">{promo.title}</h3>
                <span className="inline-flex items-center gap-1 text-sm mt-3 font-medium group-hover:gap-2 transition-all">
                  {t('shopNow')} <ArrowRight size={14} />
                </span>
              </div>
              <img
                src={promo.image}
                alt={promo.title}
                className="w-24 h-24 object-cover rounded-lg group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
