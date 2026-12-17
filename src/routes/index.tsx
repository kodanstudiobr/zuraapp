import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { HomePage } from '../pages/HomePage'
import { ExerciseCoursePage } from '../pages/ExerciseCoursePage'
import { ProfilePage } from '../pages/ProfilePage'
import { DocumentsPage } from '../pages/DocumentsPage'
import { LoginPage } from '../pages/LoginPage'
import { ProfessionalAccessPage } from '../pages/ProfessionalAccessPage'

export function AppRoutes() {
  const location = useLocation()
  const routeState = location.state as { backgroundLocation?: Location } | null
  const backgroundLocation = routeState?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profissional" element={<ProfessionalAccessPage />} />
        <Route element={<AppShell />}>
          <Route path="/paciente" element={<HomePage />} />
          <Route path="/paciente/exercicios/:slug" element={<ExerciseCoursePage />} />
          <Route path="/paciente/perfil" element={<ProfilePage />} />
          <Route path="/paciente/documentos" element={<DocumentsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {backgroundLocation && location.pathname === '/paciente/perfil' && (
        <div className="account-route-overlay app-shell--immersive-mobile">
          <ProfilePage />
        </div>
      )}
      {backgroundLocation && location.pathname === '/paciente/documentos' && (
        <div className="account-route-overlay app-shell--immersive-mobile">
          <DocumentsPage />
        </div>
      )}
    </>
  )
}
