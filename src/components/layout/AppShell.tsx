import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { MobileNavigation } from '../navigation/MobileNavigation'
import { AppFooter } from './AppFooter'

export function AppShell() {
  const location = useLocation()
  const immersivePage = location.pathname === '/paciente/documentos' || location.pathname === '/paciente/perfil'

  return (
    <div className={`app-shell${immersivePage ? ' app-shell--immersive-mobile' : ''}`}>

      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
      <AppFooter />
      <MobileNavigation />
    </div>
  )
}