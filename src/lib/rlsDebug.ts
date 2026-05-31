import { supabase } from './supabase'

/**
 * Chame isso no console do app quando um erro RLS aparecer.
 * Mostra uid, role, trainer_id e student_id do usuário logado.
 *
 * Uso: import { debugRLS } from '../../lib/rlsDebug'; debugRLS()
 */
export async function debugRLS() {
  const { data, error } = await supabase.rpc('debug_my_identity')
  if (error) {
    console.error('[RLS Debug] erro ao chamar debug_my_identity:', error.message)
    return
  }
  console.log('[RLS Debug] identidade atual:', JSON.stringify(data, null, 2))
  return data
}

/**
 * Wrapper para operações Supabase que transforma erros RLS em mensagens claras.
 * Substitui "new Error(e.message)" por uma mensagem mais descritiva.
 */
export function rlsError(operation: string, error: { message: string; code?: string }) {
  const isRLS = error.message?.includes('row-level security') ||
                error.message?.includes('violates row') ||
                error.code === '42501'

  if (isRLS) {
    return new Error(
      `Permissão negada em "${operation}". ` +
      `Seu perfil pode não estar associado corretamente. ` +
      `(RLS: ${error.message})`
    )
  }
  return new Error(error.message)
}
