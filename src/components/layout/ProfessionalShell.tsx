import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { ProfessionalSidebar } from './ProfessionalSidebar'
import { MobileNavigation } from '../navigation/MobileNavigation'
import { AppFooter } from './AppFooter'

export function ProfessionalShell() {
  return (
    <div className="app-shell pro-app-shell">
      <ProfessionalSidebar />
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
