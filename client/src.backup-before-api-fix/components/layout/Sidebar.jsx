import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Files,
  Upload,
  ChartNoAxesCombined,
  Table2,
  Bot,
  Settings,
  LogOut,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

function Sidebar() {
  const { t } = useLanguage()
  const navigate = useNavigate()

  const menuItems = [
    { key: 'dashboard', path: '/dashboard', icon: LayoutDashboard },
    { key: 'myFiles', path: '/files', icon: Files },
    { key: 'uploadFiles', path: '/upload', icon: Upload },
    { key: 'analytics', path: '/analytics', icon: ChartNoAxesCombined },
    { key: 'dataExplorer', path: '/data-explorer', icon: Table2 },
    { key: 'aiAssistant', path: '/ai-assistant', icon: Bot },
  ]

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-lg transition ${
      isActive
        ? 'bg-slate-800 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`

  return (
    <aside className="w-64 min-h-screen shrink-0 bg-slate-900 p-5 text-white">
      <h1 className="mb-10 text-2xl font-bold">
        ExcelFlow <span className="text-blue-400">AI</span>
      </h1>

      <nav className="space-y-2">
        {menuItems.map(({ key, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={linkClass}>
            <Icon size={20} />
            <span>{t(key)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-10 space-y-2 border-t border-slate-700 pt-5">
        <NavLink to="/settings" className={linkClass}>
          <Settings size={20} />
          <span>{t('settings')}</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg p-3 text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut size={20} />
          <span>{t('logout')}</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar