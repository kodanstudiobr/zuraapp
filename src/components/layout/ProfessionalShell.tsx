import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { MobileNavigation } from '../navigation/MobileNavigation'
import { AppFooter } from './AppFooter'

export function ProfessionalShell() {
  return (
    <div className="app-shell pro-app-shell">
      <AppHeader role="professional" />
      <main className="app-main pro-app-main">
        <Outlet />
      </main>
      <AppFooter />
      <MobileNavigation role="professional" />
    </div>
  )
}
