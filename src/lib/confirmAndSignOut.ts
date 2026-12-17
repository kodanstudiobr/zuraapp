import { supabase } from './supabase'

/**
 * Encerra a sessão autenticada somente após confirmação explícita.
 * A navegação é executada apenas quando o Supabase confirma o logout.
 */
export async function confirmAndSignOut(onSignedOut: () => void): Promise<void> {
  const confirmed = window.confirm('Deseja realmente sair do Zura?')
  if (!confirmed) return

  if (!supabase) {
    window.alert('Não foi possível conectar ao serviço de autenticação. Tente novamente.')
    return
  }

  const { error } = await supabase.auth.signOut()
  if (error) {
    window.alert('Não foi possível encerrar sua sessão. Verifique sua conexão e tente novamente.')
    return
  }

  onSignedOut()
}
