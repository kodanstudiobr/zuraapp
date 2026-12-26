import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { ProfessionalShell } from '../components/layout/ProfessionalShell'
import { HomePage } from '../pages/HomePage'
import { ExerciseCoursePage } from '../pages/ExerciseCoursePage'
import { ProfilePage } from '../pages/ProfilePage'
import { DocumentsPage } from '../pages/DocumentsPage'
import { LoginPage } from '../pages/LoginPage'
import {
  ProfessionalDashboardPage,
  ProfessionalPatientsPage,
  ProfessionalExercisesPage,
  ProfessionalMaterialsPage,
  ProfessionalDocumentsPage,
  ProfessionalProfilePage,
} from '../pages/ProfessionalPages'
import { supabase } from '../lib/supabase'

type ZuraRole = 'patient' | 'professional'

function RoleGuard({ requiredRole, children }: { requiredRole: ZuraRole; children: ReactNode }) {
  const [isChecking, setIsChecking] = useState(true)
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      setRedirectTo('/')
      setIsChecking(false)
      return
    }

    const client = supabase
    let active = true
    let validationId = 0

    const validateSession = async (session: { user: { id: string } } | null) => {
      const currentValidation = ++validationId
      if (!session) {
        if (active && currentValidation === validationId) {
          setRedirectTo('/')
          setIsChecking(false)
        }
        return
      }

      setIsChecking(true)
      try {
        const { data: profile, error: profileError } = await client
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle()

        if (!active || currentValidation !== validationId) return

        if (profileError || !profile || (profile.role !== 'patient' && profile.role !== 'professional')) {
          setRedirectTo('/')
          setIsChecking(false)
          return
        }

        setRedirectTo(profile.role === requiredRole ? null : profile.role === 'professional' ? '/profissional' : '/paciente')
        setIsChecking(false)
      } catch {
        if (active && currentValidation === validationId) {
          setRedirectTo('/')
          setIsChecking(false)
        }
      }
    }

    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      void Promise.resolve().then(() => {
        if (active) return validateSession(session)
      })
    })

    void client.auth.getSession().then(({ data, error }) => {
      if (active) void validateSession(error ? null : data.session)
    })

    return () => {
      active = false
      authListener.subscription.unsubscribe()
    }
  }, [requiredRole])

  if (isChecking) {
    return <div className="auth-checking" role="status">Verificando acesso...</div>
  }

  if (redirectTo) {
    return <Navigate to={redirectTo} replace />
  }

  return <>{children}</>
}

export function AppRoutes() {
  const location = useLocation()
  const routeState = location.state as { backgroundLocation?: Location } | null
  const backgroundLocation = routeState?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/profissional"
          element={
            <RoleGuard requiredRole="professional">
              <ProfessionalShell />
            </RoleGuard>
          }
        >
          <Route index element={<ProfessionalDashboardPage />} />
          <Route path="pacientes" element={<ProfessionalPatientsPage />} />
          <Route path="exercicios" element={<ProfessionalExercisesPage />} />
          <Route path="materiais" element={<ProfessionalMaterialsPage />} />
          <Route path="documentos" element={<ProfessionalDocumentsPage />} />
          <Route path="perfil" element={<ProfessionalProfilePage />} />
        </Route>

        <Route
          element={
            <RoleGuard requiredRole="patient">
              <AppShell />
            </RoleGuard>
          }
        >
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
