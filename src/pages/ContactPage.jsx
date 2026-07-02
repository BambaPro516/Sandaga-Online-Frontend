import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Seo from '../components/seo/Seo'
import { useLang } from '../context/LanguageContext'
import { useSettings } from '../context/SettingsContext'

export default function ContactPage() {
  const { t } = useLang()
  const { settings } = useSettings()
  const fallback = t('notDefined')

  const addressLine = formatAddress(settings) || fallback
  const phone = settings?.contactPhone || fallback
  const email = settings?.contactEmail || fallback

  const infoItems = [
    { icon: MapPin, title: t('address'), text: addressLine },
    { icon: Phone, title: t('phone'), text: phone },
    { icon: Mail, title: t('email'), text: email },
    { icon: Clock, title: t('workingHours'), text: t('workingHoursValue') },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <Seo
        title={t('contactUs')}
        description="Contactez Sandaga Online — notre équipe vous accompagne pour vos achats d'électronique et le suivi de vos commandes au Sénégal."
        path="/contact"
      />
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">{t('contactUs')}</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
          {t('contactDesc')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {/* Contact info */}
        <div className="space-y-6">
          {infoItems.map(({ icon: Icon, title, text }) => {
            const isMissing = text === fallback
            return (
              <div key={title} className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
                  <p className={`text-sm mt-1 ${isMissing ? 'italic text-gray-400 dark:text-gray-500' : 'text-gray-500 dark:text-gray-400'}`}>
                    {text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6">
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('name')}</label>
                <Input placeholder={t('yourName')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('email')}</label>
                <Input type="email" placeholder="your@email.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('subject')}</label>
              <Input placeholder={t('subjectPlaceholder')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('message')}</label>
              <textarea
                rows={5}
                placeholder={t('messagePlaceholder')}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-colors"
              />
            </div>
            <Button size="lg">{t('sendMessage')}</Button>
          </form>
        </div>
      </div>
    </div>
  )
}

function formatAddress(settings) {
  if (!settings) return ''
  const parts = [settings.contactAddress, settings.contactCity, settings.contactCountry]
    .map((p) => (p || '').trim())
    .filter(Boolean)
  return parts.join(', ')
}
