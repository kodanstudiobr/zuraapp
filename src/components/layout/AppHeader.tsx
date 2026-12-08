import { Menu } from 'lucide-react'

export function AppHeader() {
  return (
    <header className="app-header">
      <a className="brand" href="/" aria-label="Zura - início">
        <span className="brand-mark">z</span>
        <span className="brand-name">zura</span>
      </a>
      <button className="icon-button header-menu-button" type="button" aria-label="Abrir menu">
        <Menu size={21} />
      </button>
    </header>
  )
}