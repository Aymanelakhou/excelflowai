import { useEffect, useState } from 'react'
import { Save, Settings, Bell, Languages } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

function SettingsPage() {
  const { language, changeLanguage, t } = useLanguage()

  const [workspaceName, setWorkspaceName] = useState('ExcelFlow AI')
  const [notifications, setNotifications] = useState(true)
  const [saved, setSaved] = useState(false)

  const isArabic = language === 'ar'

  // تحميل إعدادات مساحة العمل والإشعارات
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('appSettings')

      if (savedSettings) {
        const settings = JSON.parse(savedSettings)

        setWorkspaceName(settings.workspaceName ?? 'ExcelFlow AI')
        setNotifications(settings.notifications ?? true)
      }
    } catch {
      console.error('Could not read saved settings')
    }
  }, [])

  function handleSave() {
    const settings = {
      workspaceName,
      language,
      notifications,
    }

    localStorage.setItem('appSettings', JSON.stringify(settings))
    setSaved(true)

    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div dir={isArabic ? 'rtl' : 'ltr'} className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          {t('settingsTitle')}
        </h1>

        <p className="mt-2 text-slate-500">
          {t('settingsSubtitle')}
        </p>
      </div>

      {/* Workspace settings */}
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Settings className="text-blue-600" size={22} />

          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {t('general')}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {t('workspaceDescription')}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="workspaceName"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            {t('workspaceName')}
          </label>

          <input
            id="workspaceName"
            value={workspaceName}
            onChange={(event) => {
              setWorkspaceName(event.target.value)
              setSaved(false)
            }}
            placeholder={t('workspacePlaceholder')}
            className="w-full max-w-lg rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </section>

      {/* Language settings */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Languages className="text-blue-600" size={22} />

          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {t('language')}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {t('languageDescription')}
            </p>
          </div>
        </div>

        <select
          value={language}
          onChange={(event) => {
            changeLanguage(event.target.value)
            setSaved(false)
          }}
          className="w-full max-w-lg rounded-lg border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="en">English</option>
          <option value="fr">Français</option>
          <option value="ar">العربية</option>
        </select>
      </section>

      {/* Notifications */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell className="text-blue-600" size={22} />

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {t('notifications')}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {t('notificationsDescription')}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={notifications}
            onClick={() => {
              setNotifications((current) => !current)
              setSaved(false)
            }}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              notifications ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
                notifications ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          {notifications ? t('enabled') : t('disabled')}
        </p>
      </section>

      {/* Save changes */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          <Save size={18} />
          {t('save')}
        </button>

        {saved && (
          <p className="text-sm font-medium text-green-600">
            {t('success')}
          </p>
        )}
      </div>
    </div>
  )
}

export default SettingsPage