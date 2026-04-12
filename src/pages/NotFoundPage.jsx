import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import Button from '../components/ui/Button'
import { useLang } from '../context/LanguageContext'

export default function NotFoundPage() {
  const { t } = useLang()

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('pageNotFound')}</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
        {t('pageNotFoundDesc')}
      </p>
      <Link to="/">
        <Button size="lg"><Home size={18} /> {t('backToHome')}</Button>
      </Link>
    </div>
  )
}
