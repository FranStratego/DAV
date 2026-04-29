// Espejo de las constantes del backend para uso en el frontend
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN:       'ADMIN',
  SUPERVISOR:  'SUPERVISOR',
  OPERADOR:    'OPERADOR',
  VIEWER:      'VIEWER',
}

export const MODULES = {
  CONFIG:      'config',
  SALES:       'sales',
  ACTIVATIONS: 'activations',
  CX:          'cx',
  WORKPLANS:   'workplans',
  FINANCE:     'finance',
  PROTOCOL9:   'protocol9',
}

export const ACTIONS = {
  CREATE: 'create',
  READ:   'read',
  UPDATE: 'update',
  DELETE: 'delete',
  EXPORT: 'export',
}

export const STATUS = {
  ACTIVE:   'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING:  'PENDING',
  BLOCKED:  'BLOCKED',
}

// Etiquetas legibles para la UI
export const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN:       'Administrador',
  SUPERVISOR:  'Supervisor',
  OPERADOR:    'Operador',
  VIEWER:      'Visualizador',
}

export const STATUS_LABELS = {
  ACTIVE:   'Activo',
  INACTIVE: 'Inactivo',
  PENDING:  'Pendiente',
  BLOCKED:  'Bloqueado',
}

// Tipos de catálogo (Módulo 1)
export const CATALOG_TYPES = {
  SECTOR:      'sector',
  ALIANZA:     'alianza',
  ESTRUCTURA:  'estructura',
  DIRECCION:   'direccion',
  AREA:        'area',
  PUESTO:      'puesto',
  PLAZA:       'plaza',
  SERVICIO:    'servicio',
  MODELO:      'modelo',
  FASE:        'fase',
  ACTIVIDAD:   'actividad',
  REQUISITO:   'requisito',
  BANCO:       'banco',
  CONCEPTO:    'concepto',
  PERIODO_PAGO:'periodo_pago',
}

export const CATALOG_TYPE_LABELS = {
  sector:       'Sectores',
  alianza:      'Alianzas',
  estructura:   'Estructuras',
  direccion:    'Direcciones',
  area:         'Áreas',
  puesto:       'Puestos',
  plaza:        'Plazas',
  servicio:     'Servicios',
  modelo:       'Modelos',
  fase:         'Fases',
  actividad:    'Actividades',
  requisito:    'Requisitos',
  banco:        'Bancos',
  concepto:     'Conceptos',
  periodo_pago: 'Periodos de Pago',
}
