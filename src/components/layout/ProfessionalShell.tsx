import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { ProfessionalSidebar } from './ProfessionalSidebar'
import { MobileNavigation } from '../navigation/MobileNavigation'
import { AppFooter } from './AppFooter'

const SIDEBAR_STORAGE_KEY = 'zura:professional-sidebar-collapsed'

export function ProfessionalShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed))
    } catch {
      // The sidebar remains functional for this session even if storage is unavailable.
    }
  }, [sidebarCollapsed])

  return (
    <div className={'app-shell pro-app-shell' + (sidebarCollapsed ? ' pro-app-shell--collapsed' : '')}>
      <ProfessionalSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((current) => !current)} />
      <div className="pro-main-column">
        <AppHeader role="professional" />
        <main className="app-main pro-app-main">
          <Outlet />
        </main>
        <AppFooter />
      </div>
      <MobileNavigation role="professional" />
    </div>
  )
}
