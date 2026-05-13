import { FolderTree } from 'lucide-react'
import ModulePlaceholder from '../../components/admin/ModulePlaceholder'
import { useLang } from '../../context/LanguageContext'

export default function AdminCategoriesPage() {
  const { t } = useLang()
  return (
    <ModulePlaceholder
      icon={FolderTree}
      title={t('adminCategoriesTitle')}
      subtitle={t('adminCategoriesSubtitle')}
    />
  )
}
