import { useState, type FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

type AccessRole = 'patient' | 'professional'
type FieldErrors = { email?: string; password?: string }

export function LoginPage() {
  const navigate = useNavigate()
  const [accessRole, setAccessRole] = useState<AccessRole>('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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

    // Frontend-only flow: real credential verification will be connected later.
    navigate(accessRole === 'patient' ? '/paciente' : '/profissional', {
      state: { demoAccessRole: accessRole, demoEmail: normalizedEmail },
    })
  }

  const handleForgotPassword = () => {
    setNotice('A recuperação de senha será ativada quando a autenticação for integrada.')
  }

  return (
    <main className="login-page">
      <section className="login-page__story" aria-label="Sobre o Zura">
        <div className="login-page__brand">
          <img src="/images/logo-zura.png" alt="Zura" />
        </div>

        <div className="login-page__story-copy">
          <span className="section-kicker">CONHECIMENTO ESPECIALIZADO</span>
          <h2>Cuidado e conhecimento ao alcance de todos.</h2>
          <p>Um espaço de acompanhamento, orientação e evolução, conectado a cada etapa da jornada.</p>
        </div>

        <div className="login-page__story-foot">
          <span className="login-page__story-dot" />
          <span>Uma plataforma. Dois ambientes de acesso.</span>
        </div>
        <span className="login-page__orb login-page__orb--one" aria-hidden="true" />
        <span className="login-page__orb login-page__orb--two" aria-hidden="true" />
      </section>

      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card__mobile-brand">
          <img src="/images/logo-zura.png" alt="Zura" />
        </div>
        <div className="login-card__heading">
          <span className="section-kicker">ACESSO À PLATAFORMA</span>
          <h1 id="login-title">Bem-vindo ao Zura</h1>
          <p>Acesse sua conta para continuar.</p>
        </div>

        <div className="login-role">
          <span className="login-field-label">Como deseja acessar?</span>
          <div className="login-role__options">
            <button
              className={\`login-role__option\${accessRole === 'patient' ? ' is-selected' : ''}\`}
              type="button"
              aria-pressed={accessRole === 'patient'}
              onClick={() => { setAccessRole('patient'); setNotice('') }}
            >
              <span className="login-role__icon"><UserRound size={19} /></span>
              <span className="login-role__copy"><strong>Paciente</strong><small>Meu acompanhamento</small></span>
              <span className="login-role__radio" aria-hidden="true" />
            </button>
            <button
              className={\`login-role__option\${accessRole === 'professional' ? ' is-selected' : ''}\`}
              type="button"
              aria-pressed={accessRole === 'professional'}
              onClick={() => { setAccessRole('professional'); setNotice('') }}
            >
              <span className="login-role__icon"><BriefcaseBusiness size={19} /></span>
              <span className="login-role__copy"><strong>Profissional</strong><small>Meu espaço de trabalho</small></span>
              <span className="login-role__radio" aria-hidden="true" />
            </button>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-form__field">
            <label className="login-field-label" htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              className={errors.email ? 'has-error' : ''}
              type="email"
              autoComplete="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); setNotice('') }}
            />
            {errors.email && <span className="login-form__error" id="login-email-error">{errors.email}</span>}
          </div>

          <div className="login-form__field">
            <label className="login-field-label" htmlFor="login-password">Senha</label>
            <div className={\`login-password\${errors.password ? ' has-error' : ''}\`}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); setNotice('') }}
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
            <button className="login-forgot" type="button" onClick={handleForgotPassword}>Esqueci minha senha</button>
          </div>

          {notice && <p className="login-form__notice" role="status">{notice}</p>}

          <button className="login-submit" type="submit">
            <span>Entrar</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="login-card__footnote">
          <LockKeyhole size={14} />
          <span>Área de acesso do Zura</span>
        </div>
        <p className="login-card__demo-note">Fluxo visual demonstrativo. A autenticação será conectada em uma próxima etapa.</p>
      </section>
    </main>
  )
}
