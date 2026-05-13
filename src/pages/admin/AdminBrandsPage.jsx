import { Tag } from 'lucide-react'
import ModulePlaceholder from '../../components/admin/ModulePlaceholder'
import { useLang } from '../../context/LanguageContext'

export default function AdminBrandsPage() {
  const { t } = useLang()
  return (
    <ModulePlaceholder
      icon={Tag}
      title={t('adminBrandsTitle')}
      subtitle={t('adminBrandsSubtitle')}
    />
  )
}
