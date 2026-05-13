import { Users } from 'lucide-react'
import ModulePlaceholder from '../../components/admin/ModulePlaceholder'
import { useLang } from '../../context/LanguageContext'

export default function AdminUsersPage() {
  const { t } = useLang()
  return (
    <ModulePlaceholder
      icon={Users}
      title={t('adminUsersTitle')}
      subtitle={t('adminUsersSubtitle')}
    />
  )
}
