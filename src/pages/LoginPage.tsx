import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type FieldErrors = { email?: string; password?: string }

export function LoginPage() {
  const navigate = useNavigate()

  useEffect(() => {
    if (!supabase) return
    let active = true

    const redirectIfAuthenticated = async () => {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (!active || sessionError || !sessionData.session) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', sessionData.session.user.id)
        .maybeSingle()

      if (!active || !profile) return
      if (profile.role === 'professional') navigate('/profissional', { replace: true })
      else if (profile.role === 'patient') navigate('/paciente', { replace: true })
    }

    void redirectIfAuthenticated()
    return () => { active = false }
  }, [navigate])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNotice('')

    const nextErrors: FieldErrors = {}
    const normalizedEmail = email.trim()

    if (!normalizedEmail) {
      nextErrors.email = 'Informe seu e-mail.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = 'Digite um e-mail válido.'
    }

    if (!password) {
      nextErrors.password = 'Informe sua senha.'
    } else if (password.length < 6) {
      nextErrors.password = 'A senha deve ter pelo menos 6 caracteres.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!supabase) {
      setNotice('A conexão com o serviço de acesso não está configurada. Verifique as variáveis do Supabase na Vercel.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })

      if (authError || !authData.user) {
        setNotice('Não foi possível entrar. Confira seu e-mail e sua senha.')
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .maybeSingle()

      if (profileError || !profile) {
        await supabase.auth.signOut()
        setNotice('Seu usuário ainda não possui um perfil de acesso no Zura. Solicite a liberação ao administrador.')
        return
      }

      if (profile.role === 'patient') {
        navigate('/paciente', { replace: true })
        return
      }

      if (profile.role === 'professional') {
        navigate('/profissional', { replace: true })
        return
      }

      await supabase.auth.signOut()
      setNotice('Seu perfil não possui um tipo de acesso válido. Entre em contato com o suporte.')
    } catch {
      setNotice('Ocorreu um erro ao conectar. Verifique sua internet e tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleForgotPassword = () => {
    setNotice('A recuperação de senha será disponibilizada em uma próxima etapa.')
  }

  return (
    <main className="login-page">
      <section className="login-page__visual" aria-label="Pessoa utilizando um celular">
        <img
          className="login-page__photo"
          src="/images/login-person.webp"
          alt="Pessoa sorrindo enquanto utiliza o celular"
        />
        <div className="login-page__visual-shade" aria-hidden="true" />
      </section>

      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card__brand">
          <img src="/images/logo-zura.png" alt="Zura" />
        </div>

        <div className="login-card__heading">
          <span className="section-kicker">ACESSO À PLATAFORMA</span>
          <h1 id="login-title">Bem-vindo ao Zura</h1>
          <p>Acesse sua conta para continuar.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-form__field">
            <label className="login-field-label" htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              className={errors.email ? 'has-error' : ''}
              type="email"
              autoComplete="username"
              placeholder="seuemail@exemplo.com"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrors((current) => ({ ...current, email: undefined }))
                setNotice('')
              }}
            />
            {errors.email && <span className="login-form__error" id="login-email-error">{errors.email}</span>}
          </div>

          <div className="login-form__field">
            <label className="login-field-label" htmlFor="login-password">Senha</label>
            <div className={`login-password${errors.password ? ' has-error' : ''}`}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setErrors((current) => ({ ...current, password: undefined }))
                  setNotice('')
                }}
              />
              <button
                className="login-password__toggle"
                type="button"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="login-form__error" id="login-password-error">{errors.password}</span>}
          </div>

          <div className="login-form__utilities">
            <button className="login-forgot" type="button" onClick={handleForgotPassword}>
              Esqueci minha senha
            </button>
          </div>

          {notice && <p className="login-form__notice" role="alert">{notice}</p>}

          <button className="login-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
            <span>{isSubmitting ? 'Entrando...' : 'Entrar'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="login-card__footnote">
          <LockKeyhole size={14} />
          <span>Área de acesso do Zura</span>
        </div>
      </section>
    </main>
  )
}
