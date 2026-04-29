import { useAuth } from './useAuth'
import { MODULES, ACTIONS } from '@/utils/constants'

/**
 * Hook para verificar permisos granulares del usuario.
 * Primero verifica el rol global; si tiene permisos en el objeto
 * user.permissions, los aplica a nivel módulo/acción.
 */
export const usePermissions = () => {
  const { user, hasRole } = useAuth()

  const can = (module, action = ACTIONS.READ) => {
    if (!user) return false
    // SUPER_ADMIN y ADMIN tienen acceso total
    if (hasRole('SUPER_ADMIN', 'ADMIN')) return true
    // Verificar permisos granulares del usuario
    return user.permissions?.[module]?.[action] === true
  }

  const canCreate = (module) => can(module, ACTIONS.CREATE)
  const canRead   = (module) => can(module, ACTIONS.READ)
  const canUpdate = (module) => can(module, ACTIONS.UPDATE)
  const canDelete = (module) => can(module, ACTIONS.DELETE)
  const canExport = (module) => can(module, ACTIONS.EXPORT)

  return { can, canCreate, canRead, canUpdate, canDelete, canExport, MODULES, ACTIONS }
}
