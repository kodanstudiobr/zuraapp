import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { MobileNavigation } from '../navigation/MobileNavigation'

export function AppShell() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
      <MobileNavigation />
    </div>
  )
}