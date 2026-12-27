import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type FieldErrors = { email?: string; password?: string }

const loginSlides = [
  { src: '/images/imagem02.jpg', alt: 'Pessoas reunidas em um momento de conexão e alegria' },
  { src: '/images/imagem03.png', alt: 'Comunidade Zura compartilhando experiências' },
  { src: '/images/imagem01.png', alt: 'Pessoas sorrindo e celebrando juntas' },
]

const LOGIN_SLIDE_DURATION = 5200

export function LoginPage() {
  const navigate = useNavigate()
  const [activeSlide, setActiveSlide] = useState(0)
  const [slideProgress, setSlideProgress] = useState(0)
  const [loadedSlides, setLoadedSlides] = useState<Record<number, boolean>>({})
  const [showLogin, setShowLogin] = useState(false)

  useEffect(() => {
    let mounted = true
    const preloadedImages: HTMLImageElement[] = []

    loginSlides.forEach((slide, index) => {
      const image = new Image()
      image.decoding = 'async'
      image.onload = () => {
        if (mounted) setLoadedSlides((current) => ({ ...current, [index]: true }))
      }
      image.onerror = () => {
        if (mounted) setLoadedSlides((current) => ({ ...current, [index]: true }))
      }
      image.src = slide.src
      if (image.complete && image.naturalWidth > 0) {
        setLoadedSlides((current) => ({ ...current, [index]: true }))
      }
      preloadedImages.push(image)
    })

    return () => {
      mounted = false
      preloadedImages.forEach((image) => {
        image.onload = null
        image.onerror = null
      })
    }
  }, [])

  useEffect(() => {
    if (showLogin || !loadedSlides[activeSlide]) {
      setSlideProgress(0)
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSlideProgress(0)
      return
    }

    let frame = 0
    const startedAt = window.performance.now()
    const updateProgress = (now: number) => {
      const progress = Math.min(((now - startedAt) / LOGIN_SLIDE_DURATION) * 100, 100)
      setSlideProgress(progress)
      if (progress >= 100) {
        setSlideProgress(0)
        setActiveSlide((current) => (current + 1) % loginSlides.length)
        return
      }
      frame = window.requestAnimationFrame(updateProgress)
    }

    frame = window.requestAnimationFrame(updateProgress)
    return () => window.cancelAnimationFrame(frame)
  }, [activeSlide, loadedSlides, showLogin])

  const selectSlide = (index: number) => {
    setActiveSlide(index)
    setSlideProgress(0)
  }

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
    <main className={`login-page${showLogin ? ' is-login' : ' is-intro'}`}>
      <section className="login-page__mobile-intro" aria-label="Apresentação do Zura">
        <img
          key={loginSlides[activeSlide].src}
          className="login-page__mobile-photo"
          src={loginSlides[activeSlide].src}
          alt={loginSlides[activeSlide].alt}
        />
        <div className="login-page__mobile-shade" aria-hidden="true" />
        <div className="login-page__story-indicators" aria-label="Selecionar imagem da apresentação">
          {loginSlides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              className={index === activeSlide ? 'is-active' : ''}
              aria-label={`Mostrar imagem ${index + 1} de ${loginSlides.length}`}
              aria-pressed={index === activeSlide}
              onClick={() => selectSlide(index)}
            >
              <span style={{ width: index < activeSlide ? '100%' : index === activeSlide ? `${slideProgress}%` : '0%' }} />
            </button>
          ))}
        </div>
        <img className="login-page__mobile-logo" src="/images/logo-zura.png" alt="Zura" />
        <div className="login-page__mobile-actions">
          <button className="login-page__enter" type="button" onClick={() => setShowLogin(true)}>
            Entrar <ArrowRight size={19} />
          </button>
        </div>
      </section>

      <div className="login-page__desktop">
        <section className="login-page__visual" aria-label="Apresentação visual do Zura">
          <img
            key={loginSlides[activeSlide].src}
            className="login-page__photo"
            src={loginSlides[activeSlide].src}
            alt={loginSlides[activeSlide].alt}
          />
          <div className="login-page__visual-shade" aria-hidden="true" />
          <img className="login-page__desktop-logo" src="/images/logo-zura.png" alt="Zura" />
          <div className="login-page__story-indicators" aria-label="Selecionar imagem da apresentação">
            {loginSlides.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                className={index === activeSlide ? 'is-active' : ''}
                aria-label={`Mostrar imagem ${index + 1} de ${loginSlides.length}`}
                aria-pressed={index === activeSlide}
                onClick={() => selectSlide(index)}
              >
                <span style={{ width: index < activeSlide ? '100%' : index === activeSlide ? `${slideProgress}%` : '0%' }} />
              </button>
            ))}
          </div>
          <div className="login-page__visual-caption">
            <span>CONHECIMENTO ESPECIALIZADO</span>
            <p>Conhecimento e cuidado, no seu alcance.</p>
          </div>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <button className="login-card__back" type="button" onClick={() => setShowLogin(false)}>
            <ArrowLeft size={17} /> Voltar à apresentação
          </button>
          <div className="login-card__brand">
            <img src="/images/logo-zura.png" alt="Zura" />
          </div>

          <div className="login-card__heading">
            <span className="section-kicker">SEU ESPAÇO ZURA</span>
            <h1 id="login-title">Bem-vindo de volta</h1>
            <p>Entre com seus dados para continuar sua jornada.</p>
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
      </div>
    </main>
  )
}
