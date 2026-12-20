import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

function Topbar({ userName = 'User' }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const navigate = useNavigate()
  const { t } = useLanguage()

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsProfileOpen(false)
    navigate('/login', { replace: true })
  }

  function handleSettings() {
    setIsProfileOpen(false)
    navigate('/settings')
  }

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <div className="flex items-center gap-3 bg-slate-100 px-4 py-2.5 rounded-xl w-80">
        <Search size={20} className="text-slate-400" />
        <input
          type="text"
          placeholder={t('search')}
          className="bg-transparent outline-none w-full text-sm"
        />
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          className="relative text-slate-500 hover:text-blue-600"
          aria-label={t('notifications')}
        >
          <Bell size={22} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen((open) => !open)}
            className="flex items-center gap-3"
            aria-expanded={isProfileOpen}
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>

            <span className="text-sm font-semibold text-slate-700">
              {userName}
            </span>
            <ChevronDown size={16} />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 top-14 w-48 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
              <button
                type="button"
                onClick={handleSettings}
                className="flex items-center gap-3 p-3 w-full hover:bg-slate-100 rounded-lg text-sm"
              >
                <User size={18} />
                {t('myProfile')}
              </button>

              <button
                type="button"
                onClick={handleSettings}
                className="flex items-center gap-3 p-3 w-full hover:bg-slate-100 rounded-lg text-sm"
              >
                <Settings size={18} />
                {t('settings')}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 p-3 w-full hover:bg-red-50 text-red-500 rounded-lg text-sm"
              >
                <LogOut size={18} />
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Topbar