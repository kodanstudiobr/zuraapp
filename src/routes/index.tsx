import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { HomePage } from '../pages/HomePage'
import { ExerciseCoursePage } from '../pages/ExerciseCoursePage'
import { ProfilePage } from '../pages/ProfilePage'
import { DocumentsPage } from '../pages/DocumentsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/exercicios/:slug" element={<ExerciseCoursePage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/documentos" element={<DocumentsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
