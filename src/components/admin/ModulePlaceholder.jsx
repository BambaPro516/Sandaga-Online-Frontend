import { Construction } from 'lucide-react'
import { useLang } from '../../context/LanguageContext'

export default function ModulePlaceholder({ icon: Icon, title, subtitle }) {
  const { t } = useLang()
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-10 text-center">
        <div className="inline-flex w-16 h-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
          {Icon ? <Icon size={28} /> : <Construction size={28} />}
        </div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {t('adminModuleComingSoonTitle')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
          {t('adminModuleComingSoonMessage')}
        </p>
      </div>
    </div>
  )
}
