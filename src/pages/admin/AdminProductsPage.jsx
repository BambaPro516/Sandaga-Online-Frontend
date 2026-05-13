import { Package } from 'lucide-react'
import ModulePlaceholder from '../../components/admin/ModulePlaceholder'
import { useLang } from '../../context/LanguageContext'

export default function AdminProductsPage() {
  const { t } = useLang()
  return (
    <ModulePlaceholder
      icon={Package}
      title={t('adminProductsTitle')}
      subtitle={t('adminProductsSubtitle')}
    />
  )
}
