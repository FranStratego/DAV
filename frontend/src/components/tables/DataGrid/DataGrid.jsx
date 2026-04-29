import { useState } from 'react'
import { ChevronUp, ChevronDown, Search, Plus, RefreshCw } from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import Button  from '@/components/ui/Button'
import styles  from './DataGrid.module.css'

/**
 * DataGrid reutilizable — columna sort, búsqueda, paginación, loading skeleton.
 * @param {Array}  columns    — [{ key, label, render?, sortable?, width? }]
 * @param {Array}  data       — filas de datos
 * @param {boolean} loading
 * @param {string}  searchValue
 * @param {Function} onSearch
 * @param {Function} onCreate
 * @param {string}   createLabel
 * @param {object}   pagination — { page, limit, total, totalPages }
 * @param {Function} onPageChange
 * @param {Function} onRefresh
 */
const DataGrid = ({
  columns      = [],
  data         = [],
  loading      = false,
  searchValue  = '',
  onSearch,
  onCreate,
  createLabel  = 'Nuevo',
  pagination,
  onPageChange,
  onRefresh,
  emptyMessage = 'No hay registros',
}) => {
  const [sort, setSort] = useState({ key: null, dir: 'asc' })

  const handleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    )
  }

  const sortedData = sort.key
    ? [...data].sort((a, b) => {
        const av = a[sort.key] ?? ''
        const bv = b[sort.key] ?? ''
        const cmp = String(av).localeCompare(String(bv), 'es', { numeric: true })
        return sort.dir === 'asc' ? cmp : -cmp
      })
    : data

  return (
    <div className={styles.wrapper}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        {onSearch && (
          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Buscar…"
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
        )}
        <div className={styles.toolbarRight}>
          {onRefresh && (
            <button className={styles.iconBtn} onClick={onRefresh} title="Actualizar">
              <RefreshCw size={15} className={loading ? styles.spinning : ''} />
            </button>
          )}
          {onCreate && (
            <Button size="sm" onClick={onCreate} leftIcon={<Plus size={14} />}>
              {createLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`${styles.th} ${col.sortable ? styles.sortable : ''}`}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span className={styles.thContent}>
                    {col.label}
                    {col.sortable && (
                      <span className={styles.sortIcons}>
                        <ChevronUp  size={12} className={sort.key === col.key && sort.dir === 'asc'  ? styles.sortActive : ''} />
                        <ChevronDown size={12} className={sort.key === col.key && sort.dir === 'desc' ? styles.sortActive : ''} />
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={styles.skeletonRow}>
                    {columns.map((col) => (
                      <td key={col.key} className={styles.td}>
                        <div className={`skeleton ${styles.skeletonCell}`} />
                      </td>
                    ))}
                  </tr>
                ))
              : sortedData.length === 0
              ? (
                  <tr>
                    <td colSpan={columns.length} className={styles.empty}>
                      {emptyMessage}
                    </td>
                  </tr>
                )
              : sortedData.map((row, i) => (
                  <tr key={row._id ?? i} className={styles.tr}>
                    {columns.map((col) => (
                      <td key={col.key} className={styles.td}>
                        {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {pagination && (
        <div className={styles.pagination}>
          <span className={styles.paginationInfo}>
            {pagination.total} registro{pagination.total !== 1 ? 's' : ''}
          </span>
          <div className={styles.paginationBtns}>
            <button
              className={styles.pageBtn}
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              ‹
            </button>
            {Array.from({ length: Math.min(pagination.totalPages, 7) }).map((_, i) => {
              const p = i + 1
              return (
                <button
                  key={p}
                  className={`${styles.pageBtn} ${p === pagination.page ? styles.pageBtnActive : ''}`}
                  onClick={() => onPageChange?.(p)}
                >
                  {p}
                </button>
              )
            })}
            <button
              className={styles.pageBtn}
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataGrid
