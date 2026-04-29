import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export const formatDate = (date, fmt = 'dd/MM/yyyy') =>
  date ? format(typeof date === 'string' ? parseISO(date) : date, fmt, { locale: es }) : '—'

export const formatDateTime = (date) => formatDate(date, 'dd/MM/yyyy HH:mm')

export const timeAgo = (date) =>
  date ? formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true, locale: es }) : '—'

export const formatCurrency = (amount, currency = 'MXN') =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency }).format(amount ?? 0)

export const formatNumber = (n) =>
  new Intl.NumberFormat('es-MX').format(n ?? 0)

export const truncate = (str, len = 50) =>
  str?.length > len ? str.slice(0, len) + '…' : str ?? ''

export const slugify = (str) =>
  str.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')

export const extractAxiosError = (err) =>
  err?.response?.data?.message || err?.message || 'Error inesperado'
