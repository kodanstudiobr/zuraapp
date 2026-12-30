import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts'
import {
  Dumbbell, ArrowUpDown, ArrowRight, ArrowLeft, ArrowUpRight, ChevronRight, ChevronDown, BookOpen, CalendarDays, TrendingUp,
  Check, CheckCircle2, Download, FileText, Filter,
  Plus, Search, ShieldCheck, UserRound, Users, Video, X, Pencil, Eye, Bell,
  FileCheck2, CircleAlert, Trash2, Upload
} from 'lucide-react'
import { type CourseLesson, type ExerciseCourse } from '../data/exerciseCourses'
import { deleteExerciseFromLibrary, saveExerciseLibrary, useExerciseLibrary } from '../lib/exerciseStore'
import { supabase } from '../lib/supabase'
import { MobilePageHeader } from '../components/layout/MobilePageHeader'

type PatientStatus = 'Ativo' | 'Inativo'
type Patient = {
  id: number
  name: string
  email: string
  phone: string
  address: string
  childName: string
  childAge: string
  status: PatientStatus
  createdAt: string
}

const initialPatients: Patient[] = [
  { id: 1, name: 'Ana Clara Oliveira', email: 'familia.ana@email.com', phone: '(83) 98811-2030', address: 'João Pessoa, PB', childName: 'Ana Clara', childAge: '6 anos', status: 'Ativo', createdAt: '12/12/2026' },
  { id: 2, name: 'Marcos Henrique Souza', email: 'marcos.souza@email.com', phone: '(83) 98732-1150', address: 'Cabedelo, PB', childName: 'Lucas', childAge: '8 anos', status: 'Ativo', createdAt: '08/12/2026' },
  { id: 3, name: 'Juliana Ferreira Lima', email: 'juliana.lima@email.com', phone: '(83) 99104-8821', address: 'João Pessoa, PB', childName: 'Sofia', childAge: '5 anos', status: 'Ativo', createdAt: '02/12/2026' },
  { id: 4, name: 'Roberto Alves Costa', email: 'roberto.costa@email.com', phone: '(83) 98850-7741', address: 'Bayeux, PB', childName: 'Miguel', childAge: '9 anos', status: 'Inativo', createdAt: '24/11/2026' },
  { id: 5, name: 'Camila Santos Ribeiro', email: 'camila.ribeiro@email.com', phone: '(83) 99602-3314', address: 'João Pessoa, PB', childName: 'Helena', childAge: '4 anos', status: 'Ativo', createdAt: '18/11/2026' },
  { id: 6, name: 'Paulo César Martins', email: 'paulo.martins@email.com', phone: '(83) 98776-5509', address: 'Santa Rita, PB', childName: 'Davi', childAge: '7 anos', status: 'Inativo', createdAt: '10/11/2026' },
]

const demoMaterials = [
  { id: 1, title: 'Guia de orientações para famílias', category: 'Orientações', description: 'Recomendações gerais para apoiar a rotina de atividades em casa.', date: '15/12/2026', size: '1,2 MB', pages: 12 },
  { id: 2, title: 'Caderno de atividades motoras', category: 'Atividades', description: 'Propostas de atividades para trabalhar coordenação e movimento.', date: '10/12/2026', size: '2,4 MB', pages: 18 },
  { id: 3, title: 'Ficha de acompanhamento', category: 'Formulários', description: 'Modelo demonstrativo para organização do acompanhamento.', date: '04/12/2026', size: '680 KB', pages: 4 },
  { id: 4, title: 'Orientações sobre postura', category: 'Orientações', description: 'Material de consulta sobre consciência corporal e postura.', date: '28/11/2026', size: '950 KB', pages: 9 },
]

const demoDocuments = [
  { id: 1, title: 'Comunicado — atualização da plataforma', description: 'Informações sobre novidades e melhorias disponíveis no Zura.', date: '16/12/2026', audience: 'Todos os profissionais', unread: true },
  { id: 2, title: 'Termo de uso profissional', description: 'Documento demonstrativo com orientações de utilização da plataforma.', date: '12/12/2026', audience: 'Profissionais específicos', unread: true },
  { id: 3, title: 'Calendário de conteúdos', description: 'Planejamento de publicações e materiais do próximo período.', date: '05/12/2026', audience: 'Grupo de profissionais', unread: false },
  { id: 4, title: 'Boas práticas de atendimento', description: 'Comunicado administrativo para consulta.', date: '28/11/2026', audience: 'Todos os profissionais', unread: false },
]

function downloadExample(title: string, body: string) {
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function PageHeading({ eyebrow, title, description, action, actionClassName }: { eyebrow?: string; title: string; description: string; action?: ReactNode; actionClassName?: string }) {
  return (
    <header className="pro-page-heading">
      <div>
        {eyebrow && <span className="section-kicker">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className={'pro-page-heading__action ' + (actionClassName ?? '')}>{action}</div>}
    </header>
  )
}

function StatusPill({ status }: { status: string }) {
  return <span className={'pro-status ' + (status === 'Ativo' || status === 'Lida' ? 'is-active' : 'is-muted')}>{status}</span>
}

export function ProfessionalDashboardPage() {
  const [professionalName, setProfessionalName] = useState('profissional')
  const [analyticsView, setAnalyticsView] = useState<'content' | 'users'>('users')
  const exerciseLibrary = useExerciseLibrary()
  const activeUsers = initialPatients.filter((patient) => patient.status === 'Ativo').length
  const inactiveUsers = initialPatients.length - activeUsers
  const activeRate = initialPatients.length ? Math.round((activeUsers / initialPatients.length) * 100) : 0

  useEffect(() => {
    let active = true
    const loadProfessionalName = async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!active || !data.user) return
      const metadata = data.user.user_metadata ?? {}
      const fullName = metadata.full_name || metadata.name || metadata.nome
      const email = data.user.email ?? ''
      setProfessionalName(typeof fullName === 'string' && fullName.trim()
        ? fullName.trim().split(/\s+/)[0]
        : email ? email.split('@')[0] : 'profissional')
    }
    void loadProfessionalName()
    return () => { active = false }
  }, [])

  const stats = [
    { label: 'Usuários cadastrados', value: String(initialPatients.length), note: 'Na carteira demonstrativa', icon: Users, tone: 'users' },
    { label: 'Usuários ativos', value: String(activeUsers), note: activeRate + '% da carteira', icon: TrendingUp, tone: 'active' },
    { label: 'Exercícios cadastrados', value: String(exerciseLibrary.length), note: 'Biblioteca de exercícios', icon: Dumbbell, tone: 'exercises' },
    { label: 'Materiais cadastrados', value: String(demoMaterials.length), note: 'Materiais de apoio', icon: BookOpen, tone: 'materials' },
  ]

  const chartItems = analyticsView === 'content'
    ? [
        { label: 'Exercícios', value: exerciseLibrary.length, to: '/profissional/exercicios', color: 'white' },
        { label: 'Materiais', value: demoMaterials.length, to: '/profissional/materiais', color: 'sea' },
        { label: 'Documentos', value: demoDocuments.length, to: '/profissional/documentos', color: 'graphite' },
      ]
    : [
        { label: 'Usuários ativos', value: activeUsers, to: '/profissional/pacientes', color: 'white' },
        { label: 'Usuários inativos', value: inactiveUsers, to: '/profissional/pacientes', color: 'sea' },
        { label: 'Total de usuários', value: initialPatients.length, to: '/profissional/pacientes', color: 'graphite' },
      ]
  const contentSegments = [
    { label: 'Exercícios', value: exerciseLibrary.length, color: 'var(--zura-chart-primary)', to: '/profissional/exercicios' },
    { label: 'Materiais', value: demoMaterials.length, color: 'var(--zura-chart-secondary)', to: '/profissional/materiais' },
    { label: 'Documentos', value: demoDocuments.length, color: 'var(--zura-chart-tertiary)', to: '/profissional/documentos' },
  ]
  const chartColors: Record<string, string> = {
    white: 'var(--zura-chart-primary)',
    sea: 'var(--zura-chart-secondary)',
    graphite: 'var(--zura-chart-tertiary)',
  }

  const shortcuts = [
    { title: 'Cadastrar Usuário', to: '/profissional/pacientes', icon: UserRound, state: { openCreateModal: true } },
    { title: 'Cadastrar Exercício', to: '/profissional/exercicios', icon: Dumbbell, state: { openCreateModal: true } },
  ]
  const recent = [
    { title: 'Novo documento disponibilizado', detail: 'Comunicado — atualização da plataforma', time: 'Hoje', icon: FileText, to: '/profissional/documentos' },
    { title: 'Novo material na biblioteca', detail: 'Guia de orientações para famílias', time: 'Ontem', icon: BookOpen, to: '/profissional/materiais' },
    { title: 'Exercícios atualizados', detail: 'Novos conteúdos na biblioteca de exercícios', time: 'Há 3 dias', icon: Dumbbell, to: '/profissional/exercicios' },
    { title: 'Novo usuário cadastrado', detail: 'Ana Clara Oliveira', time: '12 dez', icon: UserRound, to: '/profissional/pacientes' },
  ]

  return (
    <main className="pro-page pro-dashboard">
      <div className="pro-dashboard-mobile-heading">
        <span className="section-kicker">PAINEL ADMINISTRADOR</span>
      </div>

      <header className="pro-dashboard-header">
        <div className="pro-desktop-greeting" aria-label="Saudação">
          <span className="pro-dashboard-eyebrow">VISÃO GERAL</span>
          <h1>Olá, {professionalName}! <span aria-hidden="true">👋</span></h1>
          <p>Que bom ter você por aqui. Veja o resumo do seu espaço no Zura.</p>
        </div>

      </header>

      <section className="pro-stats pro-dashboard-stats" aria-label="Indicadores">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <article className={'pro-stat-card pro-stat-card--' + stat.tone} key={stat.label}>
              <div className="pro-stat-card__top">
                <span className="pro-stat-card__label">{stat.label}</span>
                <span className="pro-stat-card__icon"><Icon size={18} /></span>
              </div>
              <strong>{stat.value}</strong>
              <small>{stat.note}</small>
            </article>
          )
        })}
      </section>

            <section className={'pro-dashboard-analytics ' + (analyticsView === 'content' ? 'is-content-view' : 'is-users-view')} aria-label="Análises do painel">
        <article className="pro-dashboard-panel pro-dashboard-panel--bars">
          <header className="pro-dashboard-panel__header">
            <div>
              <h2>Visão Geral</h2>
              <p>Indicadores de usuários do seu Zura.</p>
            </div>
            <div className="pro-dashboard-tabs pro-dashboard-tabs__toggle" role="group" aria-label="Selecionar gráfico">
              <button type="button" className={analyticsView === 'users' ? 'is-active' : ''} aria-pressed={analyticsView === 'users'} onClick={() => setAnalyticsView('users')}>USUÁRIOS</button>
              <button type="button" className={analyticsView === 'content' ? 'is-active' : ''} aria-pressed={analyticsView === 'content'} onClick={() => setAnalyticsView('content')}>CONTEÚDO</button>
            </div>
          </header>
          <div className="pro-dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsView === 'users' ? chartItems : [
                { label: 'Exercícios', value: exerciseLibrary.length, to: '/profissional/exercicios', color: 'white' },
                { label: 'Materiais', value: demoMaterials.length, to: '/profissional/materiais', color: 'sea' },
                { label: 'Documentos', value: demoDocuments.length, to: '/profissional/documentos', color: 'graphite' },
              ]} margin={{ top: 12, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="var(--zura-chart-grid)" strokeDasharray="4 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--zura-color-muted)', fontSize: 10 }} dy={9} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--zura-color-muted)', fontSize: 9 }} width={34} />
                <Tooltip
                  cursor={{ fill: 'var(--zura-chart-hover)' }}
                  contentStyle={{ background: 'var(--zura-chart-tooltip-bg)', border: '1px solid var(--zura-chart-tooltip-border)', borderRadius: 12, boxShadow: 'var(--zura-shadow)', color: 'var(--zura-chart-tooltip-text)', fontSize: 11 }}
                  labelStyle={{ color: 'var(--zura-color-text)', marginBottom: 4 }}
                  itemStyle={{ color: 'var(--zura-chart-primary)' }}
                  formatter={(value) => [value, 'Quantidade']}
                />
                <Bar dataKey="value" radius={[8, 8, 3, 3]} maxBarSize={58} animationDuration={650}>
                  {(analyticsView === 'users' ? chartItems : [
                    { label: 'Exercícios', value: exerciseLibrary.length, to: '/profissional/exercicios', color: 'white' },
                    { label: 'Materiais', value: demoMaterials.length, to: '/profissional/materiais', color: 'sea' },
                    { label: 'Documentos', value: demoDocuments.length, to: '/profissional/documentos', color: 'graphite' },
                  ]).map((item) => <Cell key={item.label} fill={chartColors[item.color]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <footer className="pro-dashboard-panel__footer">
            <span><TrendingUp size={14} /> Usuários ativos, inativos e total</span>
            <span>Dados demonstrativos</span>
          </footer>
        </article>

        <article className="pro-dashboard-panel pro-dashboard-panel--donut">
          <header className="pro-dashboard-panel__header">
            <div>
              <h2>Conteúdos cadastrados</h2>
              <p>Distribuição do seu conteúdo.</p>
            </div>
            <div className="pro-dashboard-tabs pro-dashboard-tabs__toggle" role="group" aria-label="Selecionar gráfico">
              <button type="button" className={analyticsView === 'users' ? 'is-active' : ''} aria-pressed={analyticsView === 'users'} onClick={() => setAnalyticsView('users')}>USUÁRIOS</button>
              <button type="button" className={analyticsView === 'content' ? 'is-active' : ''} aria-pressed={analyticsView === 'content'} onClick={() => setAnalyticsView('content')}>CONTEÚDO</button>
            </div>
          </header>
          <div className="pro-dashboard-donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  contentStyle={{ background: 'var(--zura-chart-tooltip-bg)', border: '1px solid var(--zura-chart-tooltip-border)', borderRadius: 12, boxShadow: 'var(--zura-shadow)', color: 'var(--zura-chart-tooltip-text)', fontSize: 11 }}
                  labelStyle={{ color: 'var(--zura-color-text)' }}
                  itemStyle={{ color: 'var(--zura-chart-primary)' }}
                  formatter={(value) => [value, 'Itens']}
                />
                <Pie
                  data={contentSegments}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="63%"
                  outerRadius="83%"
                  paddingAngle={3}
                  cornerRadius={5}
                  stroke="var(--zura-color-surface)"
                  strokeWidth={3}
                  animationDuration={650}
                >
                  {contentSegments.map((item) => <Cell key={item.label} fill={item.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pro-dashboard-donut-center">
              <strong>{contentSegments.reduce((total, item) => total + item.value, 0)}</strong>
              <span>conteúdos</span>
            </div>
          </div>
          <div className="pro-dashboard-legend">
            {contentSegments.map((item) => (
              <Link to={item.to} key={item.label}>
                <span><i style={{ backgroundColor: item.color }} />{item.label}</span>
                <strong>{item.value}</strong>
              </Link>
            ))}
          </div>
        </article>
      </section>

      <section className="pro-dashboard-shortcuts-section" aria-label="Atalhos">
        <header className="pro-dashboard-shortcuts-heading">
          <h2>O que você precisa hoje?</h2>
        </header>
        <div className="pro-shortcuts">
          {shortcuts.map((item) => {
            const Icon = item.icon
            return <Link to={item.to} state={item.state} className="pro-shortcut" key={item.title}>
              <span className="pro-shortcut__icon"><Icon size={22} strokeWidth={1.9} /></span>
              <strong>{item.title}</strong>
              <ArrowRight size={18} />
            </Link>
          })}
        </div>
      </section>

      <section className="pro-dashboard-activity-section">
        <article className="pro-dashboard-panel pro-dashboard-panel--updates">
          <header className="pro-dashboard-panel__header">
            <div><span className="pro-dashboard-eyebrow">ATIVIDADE</span><h2>Atualizações recentes</h2></div>
            <Link className="pro-dashboard-view-all" to="/profissional/documentos">Ver documentos <ArrowUpRight size={14} /></Link>
          </header>
          <div className="pro-updates">
            {recent.map((item) => {
              const Icon = item.icon
              return <Link className="pro-update" to={item.to} key={item.title}>
                <span className="pro-update__icon"><Icon size={17} /></span>
                <span className="pro-update__copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                <time>{item.time}</time>
                <ArrowRight size={14} />
              </Link>
            })}
          </div>
        </article>
      </section>

      <p className="pro-demo-note"><ShieldCheck size={15} /> Os dados de usuários e atualizações ainda são demonstrativos. Exercícios consultam a biblioteca vinculada ao Supabase.</p>
    </main>
  )
}


export function ProfessionalPatientsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [patients, setPatients] = useState<Patient[]>(initialPatients)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [sortBy, setSortBy] = useState('recentes')
  const [openFilterMenu, setOpenFilterMenu] = useState<'status' | 'sort' | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Patient | null>(null)
  const [mobileActions, setMobileActions] = useState<Patient | null>(null)
  const [deleting, setDeleting] = useState<Patient | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', childName: '', childAge: '' })
  const [formError, setFormError] = useState('')

  const filteredPatients = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR')
    const result = patients.filter((patient) => {
      const matchesText = !normalized || (patient.name + ' ' + patient.childName + ' ' + patient.email).toLocaleLowerCase('pt-BR').includes(normalized)
      const matchesStatus = statusFilter === 'Todos' || patient.status === statusFilter
      return matchesText && matchesStatus
    })
    return result.sort((a, b) => sortBy === 'alfabetica'
      ? a.name.localeCompare(b.name, 'pt-BR')
      : sortBy === 'antigos' ? a.id - b.id : b.id - a.id)
  }, [patients, query, statusFilter, sortBy])

  useEffect(() => {
    if (!openFilterMenu) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Element && !target.closest('.pro-filter-menu')) setOpenFilterMenu(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenFilterMenu(null)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [openFilterMenu])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', email: '', phone: '', address: '', childName: '', childAge: '' })
    setFormError('')
    setFormOpen(true)
  }

  useEffect(() => {
    const routeState = location.state as { openCreateModal?: boolean } | null
    if (!routeState?.openCreateModal) return
    openCreate()
    navigate(location.pathname, { replace: true, state: null })
  }, [location.key])

  const openEdit = (patient: Patient) => {
    setEditing(patient)
    setForm({ name: patient.name, email: patient.email, phone: patient.phone, address: patient.address, childName: patient.childName, childAge: patient.childAge })
    setFormError('')
    setMobileActions(null)
    setFormOpen(true)
  }

  const savePatient = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.childName.trim() || !form.childAge.trim()) {
      setFormError('Preencha os campos obrigatórios para continuar.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setFormError('Informe um e-mail válido.')
      return
    }

    if (editing) {
      const updated: Patient = { ...editing, ...form }
      setPatients((current) => current.map((item) => item.id === editing.id ? updated : item))
    } else {
      const created: Patient = {
        id: Date.now(),
        ...form,
        status: 'Ativo',
        createdAt: new Date().toLocaleDateString('pt-BR'),
      }
      setPatients((current) => [created, ...current])
    }
    setFormOpen(false)
    setEditing(null)
  }

  useEffect(() => {
    if (!mobileActions && !formOpen && !deleting) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileActions(null)
        setFormOpen(false)
        setDeleting(null)
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [mobileActions, formOpen, deleting])

  const deletePatient = () => {
    if (!deleting) return
    setPatients((current) => current.filter((item) => item.id !== deleting.id))
    setDeleting(null)
    setMobileActions(null)
  }

  return (
    <main className="pro-page">
      <PageHeading
        title="Usuários cadastrados"
        description="Gerencie os usuários vinculados à sua conta e consulte suas informações."
        action={<button className="pro-primary-button pro-patients-create-button" type="button" onClick={openCreate}><Plus size={17} /> Cadastrar Usuário</button>}
        actionClassName="pro-patients-create-action"
      />

      <section className="pro-toolbar">
        <label className="pro-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar usuário..." aria-label="Buscar usuários" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca"><X size={16} /></button>}
        </label>
        <div className="pro-filter-menu">
          <button className="pro-filter-menu__trigger" type="button" aria-haspopup="menu" aria-expanded={openFilterMenu === 'status'} onClick={() => setOpenFilterMenu((current) => current === 'status' ? null : 'status')}>
            <Filter size={16} /><span>{statusFilter === 'Todos' ? 'Todos os status' : statusFilter}</span><ChevronDown className={openFilterMenu === 'status' ? 'is-open' : ''} size={14} />
          </button>
          {openFilterMenu === 'status' && (
            <div className="profile-dropdown pro-filter-menu__dropdown" role="menu">
              {['Todos', 'Ativo', 'Inativo'].map((value) => (
                <button key={value} type="button" role="menuitemradio" aria-checked={statusFilter === value} className={statusFilter === value ? 'is-selected' : ''} onClick={() => { setStatusFilter(value); setOpenFilterMenu(null) }}>
                  <span>{value === 'Todos' ? 'Todos os status' : value}</span>
                  {statusFilter === value && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pro-filter-menu">
          <button className="pro-filter-menu__trigger" type="button" aria-haspopup="menu" aria-expanded={openFilterMenu === 'sort'} onClick={() => setOpenFilterMenu((current) => current === 'sort' ? null : 'sort')}>
            <ArrowUpDown size={16} /><span>{sortBy === 'recentes' ? 'Mais recentes' : sortBy === 'antigos' ? 'Mais antigos' : 'Ordem alfabética'}</span><ChevronDown className={openFilterMenu === 'sort' ? 'is-open' : ''} size={14} />
          </button>
          {openFilterMenu === 'sort' && (
            <div className="profile-dropdown pro-filter-menu__dropdown" role="menu">
              {[{ value: 'recentes', label: 'Mais recentes' }, { value: 'antigos', label: 'Mais antigos' }, { value: 'alfabetica', label: 'Ordem alfabética' }].map((item) => (
                <button key={item.value} type="button" role="menuitemradio" aria-checked={sortBy === item.value} className={sortBy === item.value ? 'is-selected' : ''} onClick={() => { setSortBy(item.value); setOpenFilterMenu(null) }}>
                  <span>{item.label}</span>
                  {sortBy === item.value && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="pro-patient-list-heading">
        <span>{filteredPatients.length} usuário(s)</span>
        <span className="pro-patient-list-heading__desktop">Usuário <span>Status</span><span>Ações</span></span>
      </div>

      <section className="pro-patient-list" aria-label="Lista de usuários">
        {filteredPatients.map((patient) => (
          <article className="pro-patient-row" key={patient.id}>
            <span className="pro-avatar pro-patient-row__avatar">{patient.childName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
            <div className="pro-patient-row__identity">
              <strong>{patient.childName}</strong>
              <span>{patient.name} · {patient.childAge}</span>
            </div>
            <div className="pro-patient-row__status"><StatusPill status={patient.status} /></div>
            <div className="pro-patient-row__desktop-actions">
              <button className="pro-row-action" type="button" onClick={() => openEdit(patient)} aria-label={'Editar ' + patient.childName}><Pencil size={16} /><span>Editar</span></button>
              <button className="pro-row-action is-danger" type="button" onClick={() => setDeleting(patient)} aria-label={'Excluir ' + patient.childName}><Trash2 size={16} /><span>Excluir</span></button>
            </div>
            <button
              className="pro-patient-row__mobile-trigger"
              type="button"
              onClick={() => setMobileActions(patient)}
              aria-label={'Abrir ações do usuário ' + patient.childName}
              aria-haspopup="dialog"
            />
            <span className="pro-patient-row__mobile-arrow" aria-hidden="true"><ChevronRight size={20} /></span>
          </article>
        ))}
        {!filteredPatients.length && (
          <div className="pro-empty"><Users size={28} /><strong>Nenhum usuário encontrado</strong><span>Tente alterar a busca ou os filtros.</span></div>
        )}
      </section>

      {formOpen && createPortal(
        (

        <div className="pro-modal-backdrop pro-patient-editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false) }}>
          <section className="pro-modal pro-patient-editor" role="dialog" aria-modal="true" aria-labelledby="pro-patient-form-title">
            <MobilePageHeader title={editing ? 'Editar usuário' : 'Novo usuário'} onBack={() => setFormOpen(false)} />
            <header className="pro-modal__header pro-patient-editor__header">
              <div><span className="section-kicker">{editing ? 'EDIÇÃO DE CADASTRO' : 'NOVO CADASTRO'}</span><h2 id="pro-patient-form-title">{editing ? 'Editar usuário' : 'Novo usuário'}</h2></div>
              <button className="pro-icon-button pro-patient-editor__close" type="button" onClick={() => setFormOpen(false)} aria-label="Voltar para a lista"><X className="pro-patient-editor__desktop-close" size={18} /><ArrowLeft className="pro-patient-editor__mobile-back" size={20} /></button>
            </header>

            <form className="pro-form pro-patient-editor__form" onSubmit={savePatient}>
              <section className="pro-form-section">
                <div className="pro-form-section__heading">
                  <span className="pro-form-section__step">01</span>
                  <div><strong>Dados do responsável</strong><small>Informações de contato e identificação.</small></div>
                </div>
                <label>Nome completo do responsável *<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
                <div className="pro-form__row">
                  <label>E-mail *<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
                  <label>Telefone *<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
                </div>
                <label>Endereço<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Rua, número, cidade" /></label>
              </section>
              <section className="pro-form-section">
                <div className="pro-form-section__heading">
                  <span className="pro-form-section__step">02</span>
                  <div><strong>Dados da criança</strong><small>Informações da criança acompanhada.</small></div>
                </div>
                <div className="pro-form__row">
                  <label>Nome da criança *<input value={form.childName} onChange={(event) => setForm({ ...form, childName: event.target.value })} required /></label>
                  <label>Idade da criança *<input value={form.childAge} onChange={(event) => setForm({ ...form, childAge: event.target.value })} required placeholder="Ex.: 6 anos" /></label>
                </div>
              </section>
              {formError && <p className="pro-form__error" role="alert">{formError}</p>}
              <p className="pro-form__hint">Esta demonstração mantém os dados somente na sessão atual, sem persistência no banco de dados.</p>
              <div className="pro-modal__actions pro-patient-editor__actions">
                <button className="pro-secondary-button" type="button" onClick={() => setFormOpen(false)}>Cancelar</button>
                <button className="pro-primary-button" type="submit"><Check size={16} /> {editing ? 'Salvar alterações' : 'Cadastrar novo usuário'}</button>
              </div>
            </form>
          </section>
        </div>
        ),
        document.body,
      )}

      {mobileActions && createPortal(
        (

        <div className="pro-action-sheet-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileActions(null) }}>
          <section className="pro-action-sheet" role="dialog" aria-modal="true" aria-labelledby="pro-patient-actions-title">
            <span className="pro-action-sheet__handle" />
            <header><div><span className="section-kicker">AÇÕES DO USUÁRIO</span><h2 id="pro-patient-actions-title">{mobileActions.childName}</h2><p>{mobileActions.name} · {mobileActions.childAge}</p></div><button className="pro-icon-button" type="button" onClick={() => setMobileActions(null)} aria-label="Fechar ações"><X size={18} /></button></header>
            <button className="pro-action-sheet__item" type="button" onClick={() => openEdit(mobileActions)}><Pencil size={19} /><span>Editar cadastro</span><ChevronRight size={17} /></button>
            <button className="pro-action-sheet__item is-danger" type="button" onClick={() => { setDeleting(mobileActions); setMobileActions(null) }}><Trash2 size={19} /><span>Excluir usuário</span><ChevronRight size={17} /></button>
            <button className="pro-action-sheet__cancel" type="button" onClick={() => setMobileActions(null)}>Cancelar</button>
          </section>
        </div>
        ),
        document.body,
      )}

      {deleting && createPortal(
        (

        <div className="pro-modal-backdrop pro-delete-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleting(null) }}>
          <section className="pro-modal pro-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="pro-delete-title">
            <span className="pro-delete-modal__icon"><Trash2 size={22} /></span>
            <span className="section-kicker">EXCLUIR CADASTRO</span>
            <h2 id="pro-delete-title">Excluir usuário?</h2>
            <p>Tem certeza de que deseja excluir <strong>{deleting.childName}</strong> da sua lista? Essa ação não poderá ser desfeita nesta demonstração.</p>
            <div className="pro-modal__actions">
              <button className="pro-secondary-button" type="button" onClick={() => setDeleting(null)}>Cancelar</button>
              <button className="pro-primary-button pro-danger-button" type="button" onClick={deletePatient}><Trash2 size={15} /> Excluir usuário</button>
            </div>
          </section>
        </div>
        ),
        document.body,
      )}
    </main>
  )
}

export function ProfessionalExercisesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const exerciseLibrary = useExerciseLibrary()
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<ExerciseCourse | null>(null)
  const [editorError, setEditorError] = useState('')
  const [isUploadingCover, setIsUploadingCover] = useState(false)
  const [isUploadingCreateCover, setIsUploadingCreateCover] = useState(false)
  const [selectedCoverFileName, setSelectedCoverFileName] = useState('')
  const [createCoverError, setCreateCoverError] = useState('')
  const [isSavingExercise, setIsSavingExercise] = useState(false)
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null)
  const [mobileVideoEditor, setMobileVideoEditor] = useState<
    | { source: 'create'; videoId: string; createIndex: number }
    | { source: 'edit'; videoId: string; moduleIndex: number; lessonIndex: number }
    | null
  >(null)
  const [isMobileViewport, setIsMobileViewport] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches)
  const [createOpen, setCreateOpen] = useState(false)
  const [createNotice, setCreateNotice] = useState('')
  const [createForm, setCreateForm] = useState({ title: '', category: 'MOBILIDADE', description: '', coverImage: '', videos: [] as CourseLesson[] })
  const [deletingExercise, setDeletingExercise] = useState<ExerciseCourse | null>(null)
  const [deleteExerciseError, setDeleteExerciseError] = useState('')
  const [isDeletingExercise, setIsDeletingExercise] = useState(false)
  const filtered = exerciseLibrary.filter((item) =>
    !query || (item.title + ' ' + item.description + ' ' + item.category).toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')),
  )

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const updateViewport = () => setIsMobileViewport(media.matches)
    updateViewport()
    media.addEventListener('change', updateViewport)
    return () => media.removeEventListener('change', updateViewport)
  }, [])

  const openVideoEditor = (target:
    | { source: 'create'; videoId: string; createIndex: number }
    | { source: 'edit'; videoId: string; moduleIndex: number; lessonIndex: number }
  ) => {
    if (isMobileViewport) {
      setMobileVideoEditor(target)
      return
    }
    setExpandedVideoId((current) => current === target.videoId ? null : target.videoId)
  }

  const openEditor = (item: ExerciseCourse) => {
    setSelectedCoverFileName('')
    setDraft(JSON.parse(JSON.stringify(item)) as ExerciseCourse)
    setExpandedVideoId(isMobileViewport ? null : item.modules.flatMap((module) => module.lessons)[0]?.id ?? null)
    setMobileVideoEditor(null)
    setEditorError('')
  }

  const openCreateForm = () => {
    setCreateForm({ title: '', category: 'MOBILIDADE', description: '', coverImage: '', videos: [] })
    setExpandedVideoId(null)
    setSelectedCoverFileName('')
    setCreateCoverError('')
    setCreateNotice('')
    setCreateOpen(true)
  }

  useEffect(() => {
    const routeState = location.state as { openCreateModal?: boolean } | null
    if (!routeState?.openCreateModal) return
    openCreateForm()
    navigate(location.pathname, { replace: true, state: null })
  }, [location.key])

  const updateCreateVideo = (index: number, field: keyof CourseLesson, value: string) => {
    setCreateForm((current) => ({ ...current, videos: current.videos.map((video, videoIndex) => videoIndex === index ? { ...video, [field]: value } : video) }))
  }

  const addCreateVideo = () => {
    const id = 'video-new-' + Date.now()
    const createIndex = createForm.videos.length
    setCreateForm((current) => ({
      ...current,
      videos: [...current.videos, { id, title: '', duration: '', url: '', description: '' }],
    }))
    if (isMobileViewport) setMobileVideoEditor({ source: 'create', videoId: id, createIndex })
    else setExpandedVideoId(id)
  }

  const removeCreateVideo = (index: number) => {
    const removedId = createForm.videos[index]?.id
    setCreateForm((current) => ({ ...current, videos: current.videos.filter((_, videoIndex) => videoIndex !== index) }))
    if (removedId && expandedVideoId === removedId) setExpandedVideoId(null)
    if (removedId && mobileVideoEditor?.videoId === removedId) setMobileVideoEditor(null)
  }

  const submitCreateLayout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCreateNotice('Formulário pronto. A gravação dos exercícios será conectada ao banco de dados na próxima etapa.')
  }

  useEffect(() => {
    if (!draft && !createOpen && !deletingExercise) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (mobileVideoEditor) {
          setMobileVideoEditor(null)
          return
        }
        setDraft(null)
        setCreateOpen(false)
        setDeletingExercise(null)
        setDeleteExerciseError('')
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [Boolean(draft), createOpen, Boolean(mobileVideoEditor), Boolean(deletingExercise)])

  const updateLesson = (moduleIndex: number, lessonIndex: number, field: keyof CourseLesson, value: string) => {
    setDraft((current) => current ? ({
      ...current,
      modules: current.modules.map((module, currentModuleIndex) => currentModuleIndex !== moduleIndex
        ? module
        : {
            ...module,
            lessons: module.lessons.map((lesson, currentLessonIndex) => currentLessonIndex !== lessonIndex
              ? lesson
              : { ...lesson, [field]: value }),
          }),
    }) : current)
  }

  const addVideo = () => {
    const newVideoId = 'video-' + Date.now()
    const moduleIndex = Math.max((draft?.modules.length ?? 1) - 1, 0)
    const lessonIndex = draft?.modules[moduleIndex]?.lessons.length ?? 0
    setDraft((current) => {
      if (!current) return current
      const modules = current.modules.map((module) => ({ ...module, lessons: [...module.lessons] }))
      if (!modules.length) modules.push({ id: 'mod-novos-videos', title: 'Vídeos', lessons: [] })
      const totalVideos = modules.reduce((total, module) => total + module.lessons.length, 0)
      const lastModule = modules[modules.length - 1]
      lastModule.lessons.push({
        id: newVideoId,
        title: 'Novo vídeo ' + (totalVideos + 1),
        duration: '',
        url: '',
        description: '',
      })
      return { ...current, modules }
    })
    if (isMobileViewport) setMobileVideoEditor({ source: 'edit', videoId: newVideoId, moduleIndex, lessonIndex })
    else setExpandedVideoId(newVideoId)
  }

  const removeVideo = (moduleIndex: number, lessonIndex: number) => {
    setExpandedVideoId(null)
    setDraft((current) => current ? ({
      ...current,
      modules: current.modules.map((module, currentModuleIndex) => currentModuleIndex !== moduleIndex
        ? module
        : { ...module, lessons: module.lessons.filter((_, currentLessonIndex) => currentLessonIndex !== lessonIndex) }),
    }) : current)
    setEditorError('')
  }

  const uploadCoverImage = async (file?: File) => {
    if (!file || !draft) return
    if (!supabase) {
      setEditorError('O armazenamento de imagens não está configurado.')
      return
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setEditorError('Use uma imagem JPG, PNG ou WEBP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setEditorError('A imagem deve ter no máximo 5 MB.')
      return
    }

    setIsUploadingCover(true)
    setEditorError('')
    try {
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
      const filePath = draft.slug + '/' + crypto.randomUUID() + '.' + extension
      const { error: uploadError } = await supabase.storage
        .from('exercise-covers')
        .upload(filePath, file, { contentType: file.type, cacheControl: '3600' })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('exercise-covers').getPublicUrl(filePath)
      setDraft((current) => current ? { ...current, coverImage: data.publicUrl } : current)
      setSelectedCoverFileName(file.name)
    } catch (error) {
      setEditorError(error instanceof Error ? 'Não foi possível enviar a imagem: ' + error.message : 'Não foi possível enviar a imagem.')
    } finally {
      setIsUploadingCover(false)
    }
  }

  const uploadCreateCoverImage = async (file?: File) => {
    if (!file) return
    if (!supabase) {
      setCreateCoverError('O armazenamento de imagens não está configurado.')
      return
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setCreateCoverError('Use uma imagem JPG, PNG ou WEBP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setCreateCoverError('A imagem deve ter no máximo 5 MB.')
      return
    }

    setIsUploadingCreateCover(true)
    setCreateCoverError('')
    try {
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
      const filePath = 'drafts/' + crypto.randomUUID() + '.' + extension
      const { error: uploadError } = await supabase.storage
        .from('exercise-covers')
        .upload(filePath, file, { contentType: file.type, cacheControl: '3600' })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('exercise-covers').getPublicUrl(filePath)
      setCreateForm((current) => ({ ...current, coverImage: data.publicUrl }))
      setSelectedCoverFileName(file.name)
    } catch (error) {
      setCreateCoverError(error instanceof Error ? 'Não foi possível enviar a imagem: ' + error.message : 'Não foi possível enviar a imagem.')
    } finally {
      setIsUploadingCreateCover(false)
    }
  }

  const confirmDeleteExercise = async () => {
    if (!deletingExercise || isDeletingExercise) return
    setIsDeletingExercise(true)
    setDeleteExerciseError('')
    try {
      await deleteExerciseFromLibrary(deletingExercise.slug)
      setDeletingExercise(null)
    } catch (error) {
      setDeleteExerciseError(error instanceof Error ? error.message : 'Não foi possível excluir o exercício.')
    } finally {
      setIsDeletingExercise(false)
    }
  }

  const saveExercise = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return
    if (!draft.title.trim() || !draft.description.trim()) {
      setEditorError('Informe o título e a descrição do exercício.')
      return
    }
    const totalVideos = draft.modules.reduce((total, module) => total + module.lessons.length, 0)
    if (!totalVideos) {
      setEditorError('Adicione pelo menos um vídeo ao exercício.')
      return
    }
    const updatedLibrary = exerciseLibrary.map((item) => item.slug === draft.slug ? draft : item)
    setIsSavingExercise(true)
    setEditorError('')
    try {
      await saveExerciseLibrary(updatedLibrary)
      setDraft(null)
    } catch (error) {
      setEditorError(error instanceof Error ? error.message : 'Não foi possível salvar as alterações.')
    } finally {
      setIsSavingExercise(false)
    }
  }

  const selectedMobileVideo = mobileVideoEditor
    ? mobileVideoEditor.source === 'create'
      ? createForm.videos[mobileVideoEditor.createIndex]
      : draft?.modules[mobileVideoEditor.moduleIndex]?.lessons[mobileVideoEditor.lessonIndex]
    : null

  const removeMobileVideo = () => {
    if (!mobileVideoEditor) return
    if (mobileVideoEditor.source === 'create') removeCreateVideo(mobileVideoEditor.createIndex)
    else removeVideo(mobileVideoEditor.moduleIndex, mobileVideoEditor.lessonIndex)
    setMobileVideoEditor(null)
  }

  const renderExerciseCover = (item: ExerciseCourse, detail = false) => (
    <div className={'exercise-card__cover ' + item.tone + (item.coverImage ? ' has-cover-image' : '') + (detail ? ' exercise-card__cover--detail' : '')}>
      {item.coverImage && <img className="exercise-card__cover-image" src={item.coverImage} alt="" />}
    </div>
  )

  return <main className="pro-page">
    <PageHeading title="Biblioteca de exercícios" description="Explore os exercícios disponíveis para complementar seu trabalho profissional." action={<button className="pro-primary-button pro-exercise-create-button" type="button" onClick={openCreateForm}><Plus size={16} /> Cadastrar Exercício</button>} actionClassName="pro-exercise-create-action" />
    <section className="pro-toolbar">
      <label className="pro-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar exercício..." /></label>
    </section>
    <div className="pro-result-count">{filtered.length} exercício(s) disponível(is)</div>
    <section className="pro-library-grid">
      {filtered.map((item) => <article className="pro-exercise-card" key={item.slug}>
        <div className="pro-exercise-card__visual">
          <div className="pro-exercise-card__cover-button" aria-hidden="true">
            {renderExerciseCover(item)}
          </div>
          <div className="pro-exercise-card__overlay">
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <button className="pro-primary-button pro-exercise-card__edit" type="button" onClick={() => openEditor(item)}>
              <Pencil size={14} /> Editar Exercício
            </button>
            <button
              className="pro-primary-button pro-exercise-card__delete"
              type="button"
              onClick={() => { setDeleteExerciseError(''); setDeletingExercise(item) }}
            >
              <Trash2 size={14} /> Excluir Exercício
            </button>
          </div>
        </div>
      </article>)}
      {!filtered.length && <div className="pro-empty"><Search size={28} /><strong>Nenhum exercício encontrado</strong><span>Altere os termos ou filtros da busca.</span></div>}
    </section>

    {draft && createPortal(
      (
        <div className="pro-modal-backdrop pro-patient-editor-backdrop pro-exercise-editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setDraft(null); setEditorError('') } }}>
          <section className="pro-modal pro-patient-editor pro-exercise-editor" role="dialog" aria-modal="true" aria-labelledby="pro-exercise-editor-title">
            <MobilePageHeader title="Editar exercício" onBack={() => { setDraft(null); setEditorError('') }} />
            <header className="pro-modal__header pro-patient-editor__header">
              <div><span className="section-kicker">GERENCIAR CONTEÚDO</span><h2 id="pro-exercise-editor-title">Editar exercício</h2></div>
              <button className="pro-icon-button pro-patient-editor__close" type="button" onClick={() => { setDraft(null); setEditorError('') }} aria-label="Fechar">
                <X className="pro-patient-editor__desktop-close" size={18} />
                <ArrowLeft className="pro-patient-editor__mobile-back" size={20} />
              </button>
            </header>
            <form className="pro-form pro-patient-editor__form pro-exercise-editor__form" onSubmit={saveExercise}>
              <section className="pro-form-section">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">01</span><div><strong>Informações do exercício</strong><small>Defina o título e a descrição que serão exibidos aos pacientes.</small></div></div>
                <label>Título do exercício
                <input value={draft.title} onChange={(event) => setDraft((current) => current ? { ...current, title: event.target.value } : current)} required />
              </label>
              <label>Descrição do exercício
                <textarea value={draft.description} onChange={(event) => setDraft((current) => current ? { ...current, description: event.target.value } : current)} required />
              </label>
              </section>
              <section className="pro-form-section">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">02</span><div><strong>Imagem de capa</strong><small>Escolha a imagem que identifica este exercício.</small></div></div>
              <label className="pro-exercise-cover-upload">
                <span>Enviar imagem de capa</span>
                <span className="pro-exercise-cover-upload__control">
                  <span className="pro-exercise-cover-upload__button"><Upload size={15} /> Escolher arquivo</span>
                  <span className="pro-exercise-cover-upload__filename">{isUploadingCover ? 'Enviando imagem...' : selectedCoverFileName || 'Nenhum arquivo escolhido'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploadingCover} onChange={(event) => { const file = event.currentTarget.files?.[0]; void uploadCoverImage(file).then(() => { if (file) setSelectedCoverFileName(file.name) }); event.currentTarget.value = '' }} />
                </span>
              </label>
              <p className="pro-exercise-editor__hint">{isUploadingCover ? 'Enviando imagem...' : 'JPG, PNG ou WEBP · Até 5 MB. A imagem será salva no armazenamento do Zura.'}</p>
              <label>Ou informe uma URL pública
                <input type="url" value={draft.coverImage ?? ''} onChange={(event) => setDraft((current) => current ? { ...current, coverImage: event.target.value } : current)} placeholder="https://exemplo.com/imagem.jpg" />
              </label>
              {draft.coverImage && <div className="pro-exercise-editor__preview">
                <img src={draft.coverImage} alt="Prévia da capa do exercício" />
                <span>Prévia da imagem de capa. A proporção exibida aos pacientes será a mesma da biblioteca de exercícios.</span>
              </div>}
              </section>
              <section className="pro-form-section pro-form-section--videos">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">03</span><div><strong>Vídeos do exercício</strong><small>Organize as aulas que fazem parte deste exercício.</small></div></div>
              <p className="pro-exercise-editor__hint">Informe o endereço do vídeo e uma descrição para cada aula. Links do YouTube e Vimeo são aceitos.</p>
              {draft.modules.flatMap((module, moduleIndex) => module.lessons.map((lesson, lessonIndex) => ({ moduleIndex, lessonIndex, lesson }))).map(({ moduleIndex, lessonIndex, lesson }, index) => {
                const isExpanded = expandedVideoId === lesson.id
                return (
                  <section className={'pro-exercise-editor__video' + (isExpanded ? ' is-expanded' : '')} key={lesson.id}>
                    <button
                      className="pro-exercise-editor__video-trigger"
                      type="button"
                      aria-expanded={isMobileViewport ? undefined : isExpanded}
                      onClick={() => openVideoEditor({ source: 'edit', videoId: lesson.id, moduleIndex, lessonIndex })}
                    >
                      <span className="pro-exercise-editor__video-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="pro-exercise-editor__video-title">
                        <strong>{lesson.title.trim() || 'Vídeo ' + (index + 1)}</strong>
                        <small>{lesson.url ? 'Link adicionado' : 'Toque para adicionar os detalhes do vídeo'}</small>
                      </span>
                      {isMobileViewport ? <ChevronRight size={19} /> : <ChevronDown className={isExpanded ? 'is-open' : ''} size={18} />}
                    </button>
                    {isExpanded && !isMobileViewport && (
                      <div className="pro-exercise-editor__video-fields">
                        <label>Título do vídeo
                          <input value={lesson.title} onChange={(event) => updateLesson(moduleIndex, lessonIndex, 'title', event.target.value)} required />
                        </label>
                        <label>URL do vídeo
                          <input type="url" value={lesson.url ?? ''} onChange={(event) => updateLesson(moduleIndex, lessonIndex, 'url', event.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
                        </label>
                        <label>Descrição do vídeo
                          <textarea value={lesson.description ?? ''} onChange={(event) => updateLesson(moduleIndex, lessonIndex, 'description', event.target.value)} placeholder="Explique o conteúdo deste vídeo." />
                        </label>
                        <div className="pro-exercise-editor__video-actions">
                          <button className="pro-exercise-editor__remove" type="button" onClick={() => removeVideo(moduleIndex, lessonIndex)}><Trash2 size={14} /> Remover</button>
                          <button className="pro-exercise-editor__save" type="button" onClick={() => setExpandedVideoId(null)}><Check size={14} /> Salvar</button>
                        </div>
                      </div>
                    )}
                  </section>
                )
              })}
              <button className="pro-exercise-editor__add" type="button" onClick={addVideo}><Plus size={15} /> Adicionar vídeo</button>
              {editorError && <p className="pro-form__error" role="alert">{editorError}</p>}
              </section>
              <div className="pro-modal__actions pro-patient-editor__actions">
                <button className="pro-secondary-button" type="button" onClick={() => { setDraft(null); setEditorError('') }}>Cancelar</button>
                <button className="pro-primary-button" type="submit" disabled={isSavingExercise || isUploadingCover}><Check size={15} /> {isSavingExercise ? 'Salvando...' : 'Salvar exercício'}</button>
              </div>
            </form>
          </section>
        </div>
      ),
      document.body,
    )}

    {createOpen && createPortal(
      (
        <div className="pro-modal-backdrop pro-patient-editor-backdrop pro-exercise-create-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false) }}>
          <section className="pro-modal pro-patient-editor pro-exercise-editor" role="dialog" aria-modal="true" aria-labelledby="pro-exercise-create-title">
            <MobilePageHeader title="Cadastrar exercício" onBack={() => setCreateOpen(false)} />
            <header className="pro-modal__header pro-patient-editor__header">
              <div><span className="section-kicker">NOVO CONTEÚDO</span><h2 id="pro-exercise-create-title">Cadastrar exercício</h2></div>
              <button className="pro-icon-button pro-patient-editor__close" type="button" onClick={() => setCreateOpen(false)} aria-label="Fechar">
                <X className="pro-patient-editor__desktop-close" size={18} />
                <ArrowLeft className="pro-patient-editor__mobile-back" size={20} />
              </button>
            </header>
            <form className="pro-form pro-patient-editor__form pro-exercise-editor__form" onSubmit={submitCreateLayout}>
              <section className="pro-form-section">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">01</span><div><strong>Informações do exercício</strong><small>Defina o título e a apresentação do conteúdo.</small></div></div>
              <label>Nome do exercício *
                <input value={createForm.title} onChange={(event) => setCreateForm((current) => ({ ...current, title: event.target.value }))} placeholder="Ex.: Alongamento e mobilidade" required />
              </label>
              <label>Descrição breve *
                <textarea value={createForm.description} onChange={(event) => setCreateForm((current) => ({ ...current, description: event.target.value }))} placeholder="Apresente resumidamente o objetivo do exercício." required />
              </label>
              </section>
              <section className="pro-form-section">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">02</span><div><strong>Imagem de capa</strong><small>Escolha a imagem principal do exercício.</small></div></div>
              <label className="pro-exercise-cover-upload">
                <span>Enviar imagem de capa</span>
                <span className="pro-exercise-cover-upload__control">
                  <span className="pro-exercise-cover-upload__button"><Upload size={15} /> Escolher arquivo</span>
                  <span className="pro-exercise-cover-upload__filename">{isUploadingCreateCover ? 'Enviando imagem...' : selectedCoverFileName || 'Nenhum arquivo escolhido'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploadingCreateCover} onChange={(event) => { void uploadCreateCoverImage(event.currentTarget.files?.[0]); event.currentTarget.value = '' }} />
                </span>
              </label>
              <p className="pro-exercise-editor__hint">{isUploadingCreateCover ? 'Enviando imagem...' : 'JPG, PNG ou WEBP · Até 5 MB. A imagem será salva no armazenamento do Zura.'}</p>
              <label>Ou informe uma URL pública
                <input type="url" value={createForm.coverImage} onChange={(event) => { setCreateForm((current) => ({ ...current, coverImage: event.target.value })); setSelectedCoverFileName('') }} placeholder="https://exemplo.com/capa.jpg" />
              </label>
              {createCoverError && <p className="pro-form__error" role="alert">{createCoverError}</p>}
              {createForm.coverImage && <div className="pro-exercise-editor__preview"><img src={createForm.coverImage} alt="Prévia da capa" /><span>Prévia da imagem que aparecerá na biblioteca de exercícios.</span></div>}
              </section>
              <section className="pro-form-section pro-form-section--videos">
                <div className="pro-form-section__heading"><span className="pro-form-section__step">03</span><div><strong>Vídeos do exercício</strong><small>Adicione e organize as aulas deste exercício.</small></div></div>
              <p className="pro-exercise-editor__hint">Adicione os vídeos que farão parte deste exercício, com título, link e descrição.</p>
              {createForm.videos.length === 0 ? (
                <div className="pro-exercise-editor__video-empty">
                  <Video size={22} />
                  <strong>Nenhum vídeo adicionado</strong>
                  <span>Use o botão abaixo para incluir o primeiro vídeo deste exercício.</span>
                </div>
              ) : createForm.videos.map((video, index) => {
                const isExpanded = expandedVideoId === video.id
                return (
                  <section className={'pro-exercise-editor__video' + (isExpanded ? ' is-expanded' : '')} key={video.id}>
                    <button
                      className="pro-exercise-editor__video-trigger"
                      type="button"
                      aria-expanded={isMobileViewport ? undefined : isExpanded}
                      onClick={() => openVideoEditor({ source: 'create', videoId: video.id, createIndex: index })}
                    >
                      <span className="pro-exercise-editor__video-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="pro-exercise-editor__video-title">
                        <strong>{video.title.trim() || 'Vídeo ' + (index + 1)}</strong>
                        <small>{video.url ? 'Link adicionado' : 'Toque para adicionar os detalhes do vídeo'}</small>
                      </span>
                      {isMobileViewport ? <ChevronRight size={19} /> : <ChevronDown className={isExpanded ? 'is-open' : ''} size={18} />}
                    </button>
                    {isExpanded && !isMobileViewport && (
                      <div className="pro-exercise-editor__video-fields">
                        <label>Título do vídeo *
                          <input value={video.title} onChange={(event) => updateCreateVideo(index, 'title', event.target.value)} placeholder="Ex.: Preparação inicial" required />
                        </label>
                        <label>URL do vídeo *
                          <input type="url" value={video.url ?? ''} onChange={(event) => updateCreateVideo(index, 'url', event.target.value)} placeholder="https://www.youtube.com/watch?v=..." required />
                        </label>
                        <label>Descrição do vídeo
                          <textarea value={video.description ?? ''} onChange={(event) => updateCreateVideo(index, 'description', event.target.value)} placeholder="Descreva o conteúdo deste vídeo." />
                        </label>
                        <div className="pro-exercise-editor__video-actions">
                          <button className="pro-exercise-editor__remove" type="button" onClick={() => removeCreateVideo(index)}><Trash2 size={14} /> Remover</button>
                          <button className="pro-exercise-editor__save" type="button" onClick={() => setExpandedVideoId(null)}><Check size={14} /> Salvar</button>
                        </div>
                      </div>
                    )}
                  </section>
                )
              })}
              <button className="pro-exercise-editor__add" type="button" onClick={addCreateVideo}><Plus size={15} /> Adicionar vídeo</button>
              {createNotice && <p className="pro-form__hint" role="status">{createNotice}</p>}
              </section>
              <div className="pro-modal__actions pro-patient-editor__actions">
                <button className="pro-secondary-button" type="button" onClick={() => setCreateOpen(false)}>Cancelar</button>
                <button className="pro-primary-button" type="submit"><Check size={15} /> Cadastrar exercício</button>
              </div>
            </form>
          </section>
        </div>
      ),
      document.body,
    )}


    {deletingExercise && createPortal(
      (
        <div
          className="pro-modal-backdrop pro-delete-backdrop"
          onMouseDown={(event) => { if (event.target === event.currentTarget && !isDeletingExercise) { setDeletingExercise(null); setDeleteExerciseError('') } }}
        >
          <section className="pro-modal pro-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="pro-exercise-delete-title">
            <span className="pro-delete-modal__icon"><Trash2 size={22} /></span>
            <span className="section-kicker">EXCLUIR CONTEÚDO</span>
            <h2 id="pro-exercise-delete-title">Excluir exercício?</h2>
            <p>Tem certeza de que deseja excluir <strong>{deletingExercise.title}</strong> da biblioteca? Esta ação removerá o exercício também da área dos pacientes e não poderá ser desfeita.</p>
            {deleteExerciseError && <p className="pro-delete-modal__error" role="alert">{deleteExerciseError}</p>}
            <div className="pro-modal__actions">
              <button className="pro-secondary-button" type="button" onClick={() => { setDeletingExercise(null); setDeleteExerciseError('') }} disabled={isDeletingExercise}>Cancelar</button>
              <button className="pro-primary-button pro-danger-button" type="button" onClick={() => void confirmDeleteExercise()} disabled={isDeletingExercise}>
                <Trash2 size={15} /> {isDeletingExercise ? 'Excluindo...' : 'Excluir exercício'}
              </button>
            </div>
          </section>
        </div>
      ),
      document.body,
    )}

    {mobileVideoEditor && selectedMobileVideo && createPortal(
      (
        <div className="pro-video-editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileVideoEditor(null) }}>
          <section className="pro-video-editor-modal" role="dialog" aria-modal="true" aria-labelledby="pro-video-editor-title">
            <header className="pro-video-editor-modal__header">
              <div>
                <span className="section-kicker">VÍDEO DO EXERCÍCIO</span>
                <h2 id="pro-video-editor-title">{mobileVideoEditor.source === 'create' ? 'Adicionar vídeo' : selectedMobileVideo.title.trim() || 'Editar vídeo'}</h2>
              </div>
              <button className="pro-icon-button" type="button" onClick={() => setMobileVideoEditor(null)} aria-label="Fechar vídeo"><X size={18} /></button>
            </header>
            <div className="pro-video-editor-modal__fields">
              <label>Título do vídeo
                <input
                  value={selectedMobileVideo.title}
                  onChange={(event) => mobileVideoEditor.source === 'create'
                    ? updateCreateVideo(mobileVideoEditor.createIndex, 'title', event.target.value)
                    : updateLesson(mobileVideoEditor.moduleIndex, mobileVideoEditor.lessonIndex, 'title', event.target.value)}
                  required
                />
              </label>
              <label>URL do vídeo
                <input
                  type="url"
                  value={selectedMobileVideo.url ?? ''}
                  onChange={(event) => mobileVideoEditor.source === 'create'
                    ? updateCreateVideo(mobileVideoEditor.createIndex, 'url', event.target.value)
                    : updateLesson(mobileVideoEditor.moduleIndex, mobileVideoEditor.lessonIndex, 'url', event.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </label>
              <label>Descrição do vídeo
                <textarea
                  value={selectedMobileVideo.description ?? ''}
                  onChange={(event) => mobileVideoEditor.source === 'create'
                    ? updateCreateVideo(mobileVideoEditor.createIndex, 'description', event.target.value)
                    : updateLesson(mobileVideoEditor.moduleIndex, mobileVideoEditor.lessonIndex, 'description', event.target.value)}
                  placeholder="Explique o conteúdo deste vídeo."
                />
              </label>
            </div>
            <footer className="pro-video-editor-modal__actions">
              <button className="pro-exercise-editor__remove" type="button" onClick={removeMobileVideo}><Trash2 size={15} /> Remover</button>
              <button className="pro-exercise-editor__save" type="button" onClick={() => setMobileVideoEditor(null)}><Check size={15} /> Salvar</button>
            </footer>
          </section>
        </div>
      ),
      document.body,
    )}

  </main>
}

export function ProfessionalMaterialsPage() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<(typeof demoMaterials)[number] | null>(null)
  const filtered = demoMaterials.filter((item) => !query || (item.title + ' ' + item.description).toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
  const makeContent = (item: (typeof demoMaterials)[number]) => 'ZURA — MATERIAL DE APOIO\n\n' + item.title + '\n\n' + item.description + '\n\nMaterial demonstrativo para apresentação da biblioteca profissional.\n'
  return <main className="pro-page">
    <PageHeading title="Materiais de Apoio" description="Acesse conteúdos e materiais disponibilizados pelo Zura para apoiar sua prática profissional." />
    <section className="pro-toolbar"><label className="pro-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar material..." /></label></section>
    <div className="pro-result-count">{filtered.length} material(is) encontrado(s)</div>
    <section className="pro-material-grid">{filtered.map((item, index) => <article className="pro-material-card" key={item.id}><div className={'pro-material-card__art tone-' + (index % 3)} role="img" aria-label={item.title}><span>ZURA · MATERIAL DE APOIO</span><strong>{item.title}</strong><small>GUIA DIGITAL · PDF</small></div><div className="pro-material-card__body"><div className="pro-card-actions"><button className="pro-secondary-button" type="button" onClick={() => setSelected(item)}><Eye size={15} /> Visualizar</button><button className="pro-primary-button" type="button" onClick={() => downloadExample(item.title, makeContent(item))}><Download size={15} /> Baixar</button></div></div></article>)}</section>
    {selected && <div className="pro-modal-backdrop pro-material-preview-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="pro-modal" role="dialog" aria-modal="true" aria-labelledby="pro-material-title"><header className="pro-modal__header"><div><span className="section-kicker">MATERIAL DE APOIO · EXEMPLO</span><h2 id="pro-material-title">{selected.title}</h2></div><button className="pro-icon-button" type="button" onClick={() => setSelected(null)} aria-label="Fechar"><X size={18} /></button></header><div className="pro-file-preview"><FileText size={36} /><strong>{selected.title}</strong><p>{selected.description}</p><span>Prévia demonstrativa · PDF real será conectado posteriormente</span></div><div className="pro-modal__actions"><button className="pro-secondary-button" type="button" onClick={() => setSelected(null)}>Fechar</button><button className="pro-primary-button" type="button" onClick={() => downloadExample(selected.title, makeContent(selected))}><Download size={15} /> Baixar exemplo</button></div></section></div>}
  </main>
}

export function ProfessionalDocumentsPage() {
  const [items, setItems] = useState(demoDocuments)
  const [query, setQuery] = useState('')
  const [recipientQuery, setRecipientQuery] = useState('')
  const [selectedRecipient, setSelectedRecipient] = useState<Patient | null>(null)
  const [documentType, setDocumentType] = useState('Relatório de evolução')
  const [documentTitle, setDocumentTitle] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [sendError, setSendError] = useState('')
  const [sendNotice, setSendNotice] = useState('')
  const [selected, setSelected] = useState<(typeof demoDocuments)[number] | null>(null)

  const filtered = items.filter((item) => !query || (item.title + ' ' + item.description + ' ' + item.audience).toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')))
  const filteredRecipients = initialPatients.filter((patient) =>
    !recipientQuery || (patient.childName + ' ' + patient.name + ' ' + patient.email).toLocaleLowerCase('pt-BR').includes(recipientQuery.toLocaleLowerCase('pt-BR')),
  )
  const markRead = (id: number) => {
    setItems((current) => current.map((item) => item.id === id ? { ...item, unread: false } : item))
    setSelected((current) => current?.id === id ? { ...current, unread: false } : current)
  }
  const contentFor = (item: (typeof demoDocuments)[number]) => 'ZURA — DOCUMENTO ADMINISTRATIVO\\n\\n' + item.title + '\\n\\n' + item.description + '\\n\\nDestinatários: ' + item.audience + '\\nData de envio: ' + item.date + '\\n'

  const handleSendDocument = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSendError('')
    setSendNotice('')
    if (!selectedRecipient) {
      setSendError('Pesquise e selecione um usuário para receber o documento.')
      return
    }
    if (!selectedFile) {
      setSendError('Selecione o arquivo que deseja enviar.')
      return
    }

    const title = documentTitle.trim() || selectedFile.name.replace(/\\.[^.]+$/, '')
    const created = {
      id: Date.now(),
      title,
      description: documentType + ' · ' + selectedFile.name,
      date: new Date().toLocaleDateString('pt-BR'),
      audience: selectedRecipient.childName + ' · ' + selectedRecipient.name,
      unread: true,
    }
    setItems((current) => [created, ...current])
    setDocumentTitle('')
    setSelectedFile(null)
    setRecipientQuery('')
    setSelectedRecipient(null)
    const fileInput = document.getElementById('pro-document-upload') as HTMLInputElement | null
    if (fileInput) fileInput.value = ''
    setSendNotice('Documento adicionado à lista de envios demonstrativa para ' + selectedRecipient.childName + '.')
  }

  return <main className="pro-page pro-documents-page">
    <PageHeading title="Relatórios e documentos" description="Organize relatórios e envie documentos para usuários específicos da sua carteira." />

    <section className="pro-document-composer" aria-labelledby="pro-document-composer-title">
      <header className="pro-document-composer__header">
        <span className="pro-document-composer__icon"><Upload size={19} /></span>
        <div>
          <h2 id="pro-document-composer-title">Enviar novo documento</h2>
          <p>Selecione o destinatário, classifique o documento e anexe o arquivo.</p>
        </div>
      </header>
      <form className="pro-document-composer__form" onSubmit={handleSendDocument}>
        <div className="pro-document-recipient">
          <label className="pro-document-field">
            <span>Pesquisar usuário cadastrado</span>
            <div className="pro-search">
              <Search size={17} />
              <input
                value={selectedRecipient ? selectedRecipient.childName : recipientQuery}
                onChange={(event) => { setSelectedRecipient(null); setRecipientQuery(event.target.value) }}
                onFocus={() => { if (selectedRecipient) setRecipientQuery('') }}
                placeholder="Digite o nome do usuário..."
                aria-label="Pesquisar usuário cadastrado"
              />
              {selectedRecipient && <button type="button" aria-label="Remover destinatário" onClick={() => { setSelectedRecipient(null); setRecipientQuery('') }}><X size={15} /></button>}
            </div>
          </label>
          {recipientQuery.trim() && !selectedRecipient && (
            <div className="pro-document-recipient__results" role="listbox" aria-label="Usuários encontrados">
              {filteredRecipients.length ? filteredRecipients.map((patient) => (
                <button type="button" role="option" aria-selected="false" key={patient.id} onClick={() => { setSelectedRecipient(patient); setRecipientQuery(patient.childName) }}>
                  <span className="pro-document-recipient__avatar">{patient.childName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                  <span><strong>{patient.childName}</strong><small>{patient.name} · {patient.childAge}</small></span>
                  <ChevronRight size={16} />
                </button>
              )) : <p>Nenhum usuário encontrado.</p>}
            </div>
          )}
          {selectedRecipient && <div className="pro-document-recipient__selected"><CheckCircle2 size={15} /><span>Destinatário selecionado: <strong>{selectedRecipient.childName}</strong></span></div>}
        </div>

        <div className="pro-document-composer__row">
          <label className="pro-document-field">
            <span>Tipo de documento</span>
            <select className="pro-select" value={documentType} onChange={(event) => setDocumentType(event.target.value)}>
              <option>Relatório de evolução</option>
              <option>Relatório de avaliação</option>
              <option>Plano terapêutico</option>
              <option>Orientações</option>
              <option>Comunicado</option>
              <option>Outro documento</option>
            </select>
          </label>
          <label className="pro-document-field">
            <span>Nome do documento (opcional)</span>
            <input value={documentTitle} onChange={(event) => setDocumentTitle(event.target.value)} placeholder="Ex.: Relatório mensal" />
          </label>
        </div>

        <label className="pro-document-upload" htmlFor="pro-document-upload">
          <Upload size={20} />
          <span><strong>{selectedFile ? selectedFile.name : 'Selecionar arquivo'}</strong><small>PDF, DOC ou DOCX · arquivo demonstrativo nesta etapa</small></span>
          <input id="pro-document-upload" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} />
          <span className="pro-document-upload__action">Escolher arquivo</span>
        </label>

        {sendError && <p className="pro-form__error" role="alert">{sendError}</p>}
        {sendNotice && <p className="pro-document-composer__notice" role="status"><CheckCircle2 size={15} />{sendNotice}</p>}
        <div className="pro-document-composer__footer">
          <p>O envio será integrado ao banco de dados posteriormente. Nesta etapa, a ação é apenas demonstrativa.</p>
          <button className="pro-primary-button" type="submit"><Upload size={16} /> Enviar documento</button>
        </div>
      </form>
    </section>

    <section className="pro-document-archive" aria-labelledby="pro-document-archive-title">
      <header className="pro-document-archive__header">
        <div><h2 id="pro-document-archive-title">Documentos enviados</h2><p>Acompanhe os documentos da demonstração.</p></div>
        <span className="pro-document-counter"><Bell size={16} /> {items.filter((item) => item.unread).length} recentes</span>
      </header>
      <section className="pro-toolbar">
        <label className="pro-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar relatório ou documento..." /></label>
      </section>
      <section className="pro-document-list">{filtered.map((item) => <article className={'pro-document-card' + (item.unread ? ' is-unread' : '')} key={item.id}><span className="pro-document-card__icon"><FileCheck2 size={22} /></span><div className="pro-document-card__main"><div className="pro-document-card__title"><h2>{item.title}</h2>{item.unread && <span className="pro-new-label">NOVO</span>}</div><p>{item.description}</p><div className="pro-document-card__meta"><span><CalendarDays size={13} />{item.date}</span><span><Users size={13} />{item.audience}</span><span>Arquivo demonstrativo</span></div></div><div className="pro-document-card__actions"><button className="pro-secondary-button" type="button" onClick={() => { setSelected(item); markRead(item.id) }}><Eye size={15} /> Visualizar</button><button className="pro-icon-button" type="button" aria-label="Baixar documento" onClick={() => { markRead(item.id); downloadExample(item.title, contentFor(item)) }}><Download size={17} /></button></div></article>)}</section>
      {!filtered.length && <div className="pro-empty"><FileText size={26} /><strong>Nenhum documento encontrado</strong><span>Altere a busca para consultar outros documentos.</span></div>}
    </section>

    {selected && <div className="pro-modal-backdrop pro-document-preview-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="pro-modal" role="dialog" aria-modal="true" aria-labelledby="pro-doc-title"><header className="pro-modal__header"><div><span className="section-kicker">DOCUMENTO</span><h2 id="pro-doc-title">{selected.title}</h2></div><button className="pro-icon-button" type="button" onClick={() => setSelected(null)} aria-label="Fechar"><X size={18} /></button></header><div className="pro-file-preview"><FileText size={36} /><strong>{selected.title}</strong><p>{selected.description}</p><span>Registrado em {selected.date} · {selected.audience}</span></div><div className="pro-modal__actions"><button className="pro-secondary-button" type="button" onClick={() => setSelected(null)}>Fechar</button><button className="pro-primary-button" type="button" onClick={() => downloadExample(selected.title, contentFor(selected))}><Download size={15} /> Baixar exemplo</button></div></section></div>}
  </main>
}

export function ProfessionalProfilePage() {
  const [editing, setEditing] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [name, setName] = useState('Profissional Zura')
  const [email, setEmail] = useState('profissional@exemplo.com')
  const [phone, setPhone] = useState('(83) 99999-0000')
  const [specialty, setSpecialty] = useState('Fisioterapia')
  const [registration, setRegistration] = useState('CREFITO — demonstração')
  const [passwordMessage, setPasswordMessage] = useState('')
  const saveProfile = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setEditing(false); setSaved(true) }
  const changePassword = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setPasswordMessage('Demonstração concluída. A alteração real da senha será conectada ao serviço de autenticação em uma próxima etapa.'); setPasswordOpen(false) }
  return <main className="pro-page pro-profile-page">
    <MobilePageHeader title="Meus dados" />
    <PageHeading title="Meu perfil" description="Consulte e atualize suas informações profissionais." action={<button className="pro-secondary-button" type="button" onClick={() => setEditing((value) => !value)}><Pencil size={15} /> {editing ? 'Cancelar edição' : 'Editar perfil'}</button>} />
    <section className="pro-profile-card"><div className="pro-profile-card__identity"><span className="pro-avatar pro-avatar--profile">{name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div><h2>{name}</h2><p>Conta profissional · <StatusPill status="Ativo" /></p></div></div>
      {saved && <p className="pro-success-message"><CheckCircle2 size={16} /> Informações atualizadas nesta demonstração.</p>}
      {editing ? <form className="pro-form pro-profile-form" onSubmit={saveProfile}><label>Nome completo<input value={name} onChange={(event) => setName(event.target.value)} required /></label><div className="pro-form__row"><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Telefone<input value={phone} onChange={(event) => setPhone(event.target.value)} /></label></div><div className="pro-form__row"><label>Área profissional<input value={specialty} onChange={(event) => setSpecialty(event.target.value)} /></label><label>Registro profissional<input value={registration} onChange={(event) => setRegistration(event.target.value)} /></label></div><div className="pro-modal__actions"><button className="pro-secondary-button" type="button" onClick={() => setEditing(false)}>Cancelar</button><button className="pro-primary-button" type="submit"><Check size={16} /> Salvar alterações</button></div></form> : <div className="pro-detail-grid"><div><span>Nome completo</span><strong>{name}</strong></div><div><span>E-mail</span><strong>{email}</strong></div><div><span>Telefone</span><strong>{phone}</strong></div><div><span>Área profissional</span><strong>{specialty}</strong></div><div><span>Registro profissional</span><strong>{registration}</strong></div><div><span>Data de cadastro</span><strong>01/12/2026</strong></div></div>}
      <div className="pro-profile-security"><div><ShieldCheck size={18} /><span><strong>Segurança da conta</strong><small>Gerencie a senha de acesso à plataforma.</small></span></div><button className="pro-secondary-button" type="button" onClick={() => { setPasswordOpen(true); setPasswordMessage('') }}>Alterar senha</button></div>
      {passwordMessage && <p className="pro-success-message"><CircleAlert size={16} /> {passwordMessage}</p>}
    </section>
    {passwordOpen && <div className="pro-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPasswordOpen(false) }}><section className="pro-modal" role="dialog" aria-modal="true" aria-labelledby="pro-password-title"><header className="pro-modal__header"><div><span className="section-kicker">SEGURANÇA</span><h2 id="pro-password-title">Alterar senha</h2></div><button className="pro-icon-button" type="button" onClick={() => setPasswordOpen(false)} aria-label="Fechar"><X size={18} /></button></header><form className="pro-form" onSubmit={changePassword}><label>Senha atual<input type="password" required minLength={6} /></label><label>Nova senha<input type="password" required minLength={6} /></label><label>Confirmar nova senha<input type="password" required minLength={6} /></label><p className="pro-form__hint">Nesta etapa a tela é demonstrativa e não altera a senha real da conta.</p><div className="pro-modal__actions"><button className="pro-secondary-button" type="button" onClick={() => setPasswordOpen(false)}>Cancelar</button><button className="pro-primary-button" type="submit">Confirmar</button></div></form></section></div>}
  </main>
}
