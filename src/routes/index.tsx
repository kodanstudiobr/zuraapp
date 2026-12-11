import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { HomePage } from '../pages/HomePage'
import { ExerciseCoursePage } from '../pages/ExerciseCoursePage'
import { ProfilePage } from '../pages/ProfilePage'
import { DocumentsPage } from '../pages/DocumentsPage'

export function AppRoutes() {
  const location = useLocation()
  const routeState = location.state as { backgroundLocation?: Location } | null
  const backgroundLocation = routeState?.backgroundLocation

  return (
    <>
    <Routes location={backgroundLocation || location}>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/exercicios/:slug" element={<ExerciseCoursePage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/documentos" element={<DocumentsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    {backgroundLocation && location.pathname === '/perfil' && (
      <div className="account-route-overlay app-shell--immersive-mobile">
        <ProfilePage />
      </div>
    )}
    {backgroundLocation && location.pathname === '/documentos' && (
      <div className="account-route-overlay app-shell--immersive-mobile">
        <DocumentsPage />
      </div>
    )}
    </>
  )
}
