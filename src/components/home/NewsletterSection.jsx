import { Mail } from 'lucide-react'
import Button from '../ui/Button'
import { useLang } from '../../context/LanguageContext'

export default function NewsletterSection() {
  const { t } = useLang()

  return (
    <section className="py-10 md:py-16 bg-primary">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-xl mx-auto">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center">
            <Mail size={24} className="text-white" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
            {t('stayUpdated')}
          </h2>
          <p className="text-white/80 mb-6">
            {t('newsletterDesc')}
          </p>
          <form
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder={t('enterEmail')}
              className="flex-1 px-5 py-3 rounded-full bg-white/20 text-white placeholder-white/60 border border-white/30 focus:outline-none focus:bg-white/30 transition-colors"
            />
            <Button
              variant="secondary"
              className="!bg-white !text-primary hover:!bg-gray-100 rounded-full"
              size="lg"
            >
              {t('subscribe')}
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}
