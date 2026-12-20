import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import {
  LanguageProvider,
  useLanguage,
} from '../../context/LanguageContext'

function DashboardContent() {
  const { language } = useLanguage()
  const isArabic = language === 'ar'

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="flex min-h-screen bg-slate-50"
    >
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Topbar userName="ayman" />

        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function DashboardLayout() {
  return (
    <LanguageProvider>
      <DashboardContent />
    </LanguageProvider>
  )
}

export default DashboardLayout