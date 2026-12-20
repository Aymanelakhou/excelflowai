import { createContext, useContext, useEffect, useState } from 'react'

const LanguageContext = createContext(null)

const translations = {
  en: {
    dashboard: 'Dashboard',
    myFiles: 'My Files',
    uploadFiles: 'Upload Files',
    analytics: 'Analytics',
    dataExplorer: 'Data Explorer',
    aiAssistant: 'AI Assistant',
    settings: 'Settings',
    myProfile: 'My Profile',
    logout: 'Logout',
    search: 'Search your files...',
    notifications: 'Notifications',

    settingsTitle: 'Settings',
    settingsSubtitle: 'Manage your application preferences.',
    general: 'General Settings',
    workspaceDescription: 'Configure your ExcelFlow AI workspace.',
    workspaceName: 'Workspace name',
    workspacePlaceholder: 'Enter workspace name',
    language: 'Language',
    languageDescription: 'Choose your preferred language.',
    notificationsDescription: 'Enable or disable application notifications.',
    enabled: 'Notifications are enabled.',
    disabled: 'Notifications are disabled.',
    save: 'Save Changes',
    success: 'Settings saved successfully.',
  },

  fr: {
    dashboard: 'Tableau de bord',
    myFiles: 'Mes fichiers',
    uploadFiles: 'Importer des fichiers',
    analytics: 'Analytique',
    dataExplorer: 'Explorateur de données',
    aiAssistant: 'Assistant IA',
    settings: 'Paramètres',
    myProfile: 'Mon profil',
    logout: 'Déconnexion',
    search: 'Rechercher vos fichiers...',
    notifications: 'Notifications',

    settingsTitle: 'Paramètres',
    settingsSubtitle: 'Gérez les préférences de votre application.',
    general: 'Paramètres généraux',
    workspaceDescription: 'Configurez votre espace ExcelFlow AI.',
    workspaceName: 'Nom de l’espace de travail',
    workspacePlaceholder: 'Saisissez le nom de l’espace',
    language: 'Langue',
    languageDescription: 'Choisissez votre langue préférée.',
    notificationsDescription: 'Activer ou désactiver les notifications.',
    enabled: 'Les notifications sont activées.',
    disabled: 'Les notifications sont désactivées.',
    save: 'Enregistrer les modifications',
    success: 'Paramètres enregistrés avec succès.',
  },

  ar: {
    dashboard: 'لوحة التحكم',
    myFiles: 'ملفاتي',
    uploadFiles: 'رفع الملفات',
    analytics: 'التحليلات',
    dataExplorer: 'مستكشف البيانات',
    aiAssistant: 'المساعد الذكي',
    settings: 'الإعدادات',
    myProfile: 'ملفي الشخصي',
    logout: 'تسجيل الخروج',
    search: 'ابحث عن ملفاتك...',
    notifications: 'الإشعارات',

    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'تدبير تفضيلات التطبيق.',
    general: 'الإعدادات العامة',
    workspaceDescription: 'قم بإعداد مساحة عمل ExcelFlow AI.',
    workspaceName: 'اسم مساحة العمل',
    workspacePlaceholder: 'أدخل اسم مساحة العمل',
    language: 'اللغة',
    languageDescription: 'اختر اللغة المفضلة لديك.',
    notificationsDescription: 'تفعيل أو إيقاف إشعارات التطبيق.',
    enabled: 'الإشعارات مفعّلة.',
    disabled: 'الإشعارات غير مفعّلة.',
    save: 'حفظ التغييرات',
    success: 'تم حفظ الإعدادات بنجاح.',
  },
}

function readInitialLanguage() {
  try {
    const settings = JSON.parse(localStorage.getItem('appSettings') || '{}')
    return ['en', 'fr', 'ar'].includes(settings.language)
      ? settings.language
      : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  function changeLanguage(nextLanguage) {
    setLanguage(nextLanguage)

    try {
      const currentSettings = JSON.parse(
        localStorage.getItem('appSettings') || '{}'
      )

      localStorage.setItem(
        'appSettings',
        JSON.stringify({
          ...currentSettings,
          language: nextLanguage,
        })
      )
    } catch {
      localStorage.setItem(
        'appSettings',
        JSON.stringify({ language: nextLanguage })
      )
    }
  }

  const t = (key) => translations[language]?.[key] ?? translations.en[key] ?? key

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }

  return context
}