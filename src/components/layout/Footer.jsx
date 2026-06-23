import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Globe, MessageCircle, Camera, Play } from 'lucide-react'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { useLang } from '../../context/LanguageContext'
import { useSettings } from '../../context/SettingsContext'

const socialLinks = [
  { icon: Globe, href: '#', label: 'Facebook' },
  { icon: MessageCircle, href: '#', label: 'Twitter' },
  { icon: Camera, href: '#', label: 'Instagram' },
  { icon: Play, href: '#', label: 'Youtube' },
]

export default function Footer() {
  const { t } = useLang()
  const { settings } = useSettings()
  const fallback = t('notDefined')

  const addressLine = formatAddress(settings) || fallback
  const phone = settings?.contactPhone || fallback
  const email = settings?.contactEmail || fallback
  const siteName = settings?.siteName || 'Buurelec'

  const footerLinks = {
    [t('quickLinks')]: [
      { name: t('home'), path: '/' },
      { name: t('shop'), path: '/shop' },
      { name: t('deals'), path: '/deals' },
      { name: t('aboutUs'), path: '/about' },
      { name: t('contact'), path: '/contact' },
    ],
    [t('customerService')]: [
      { name: t('myAccount'), path: '/account' },
      { name: t('orderTracking'), path: '/tracking' },
      { name: t('wishlist'), path: '/wishlist' },
      { name: t('returnsAndRefunds'), path: '/returns' },
      { name: t('faq'), path: '/faq' },
    ],
  }

  return (
    <footer className="bg-dark-bg text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={siteName}
                  className="w-8 h-8 rounded-lg object-contain bg-white/5"
                />
              ) : (
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {siteName.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <span className="text-xl font-bold text-white">{siteName}</span>
            </Link>
            <p className="text-sm mb-4 leading-relaxed">
              {settings?.siteTagline || t('footerDesc')}
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                <span className={addressLine === fallback ? 'italic text-gray-500' : ''}>
                  {addressLine}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-primary shrink-0" />
                {phone === fallback ? (
                  <span className="italic text-gray-500">{phone}</span>
                ) : (
                  <a href={`tel:${phone}`} className="hover:text-primary transition-colors">
                    {phone}
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-primary shrink-0" />
                {email === fallback ? (
                  <span className="italic text-gray-500">{email}</span>
                ) : (
                  <a href={`mailto:${email}`} className="hover:text-primary transition-colors">
                    {email}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Links columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-sm hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('newsletter')}</h4>
            <p className="text-sm mb-4">{t('newsletterFooterDesc')}</p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <Input
                type="email"
                placeholder={t('yourEmail')}
                className="flex-1 text-sm !bg-gray-800 !border-gray-700"
              />
              <Button size="md">{t('subscribe')}</Button>
            </form>
            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-primary text-gray-400 hover:text-white transition-all"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <span>&copy; {new Date().getFullYear()} {siteName}. {t('allRightsReserved')}</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-gray-300 transition-colors">{t('privacyPolicy')}</Link>
            <Link to="/terms" className="hover:text-gray-300 transition-colors">{t('termsOfService')}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

function formatAddress(settings) {
  if (!settings) return ''
  const parts = [settings.contactAddress, settings.contactCity, settings.contactCountry]
    .map((p) => (p || '').trim())
    .filter(Boolean)
  return parts.join(', ')
}
