import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { MobileNavigation } from '../navigation/MobileNavigation'
import { AppFooter } from './AppFooter'

export function AppShell() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
      <AppFooter />
      <MobileNavigation />
    </div>
  )
}