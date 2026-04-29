import { useState, useEffect } from 'react'
import { catalogsService } from '@/services'
import { CATALOG_TYPES, CATALOG_TYPE_LABELS, STATUS_LABELS } from '@/utils/constants'
import { extractAxiosError, formatDate } from '@/utils/formatters'
import { usePermissions } from '@/hooks/usePermissions'
import toast from 'react-hot-toast'

import PageWrapper from '@/components/layout/PageWrapper'
import DataGrid from '@/components/tables/DataGrid'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { Plus } from 'lucide-react'
import styles from './ConfigMaestra.module.css'

const TABS = [
  {
    id: 'corporativo', label: 'Corporativo',
    types: [CATALOG_TYPES.SECTOR, CATALOG_TYPES.ALIANZA, CATALOG_TYPES.ESTRUCTURA],
  },
  {
    id: 'operaciones', label: 'Operaciones',
    types: [CATALOG_TYPES.DIRECCION, CATALOG_TYPES.AREA, CATALOG_TYPES.PUESTO, CATALOG_TYPES.PLAZA],
  },
  {
    id: 'motor', label: 'Motor de Servicio',
    types: [CATALOG_TYPES.SERVICIO, CATALOG_TYPES.MODELO, CATALOG_TYPES.FASE, CATALOG_TYPES.ACTIVIDAD, CATALOG_TYPES.REQUISITO],
  },
  {
    id: 'financiero', label: 'Financiero',
    types: [CATALOG_TYPES.BANCO, CATALOG_TYPES.CONCEPTO, CATALOG_TYPES.PERIODO_PAGO],
  },
]

const ConfigMaestra = () => {
  const { canCreate, canUpdate, MODULES } = usePermissions()
  const canEdit = canUpdate(MODULES.CONFIG)

  const [activeTab,  setActiveTab]  = useState(TABS[0].id)
  const [activeType, setActiveType] = useState(TABS[0].types[0])

  const [data,       setData]       = useState([])
  const [total,      setTotal]      = useState(0)
  const [loading,    setLoading]    = useState(false)
  const [search,     setSearch]     = useState('')
  const [page,       setPage]       = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form,        setForm]        = useState({ nombre: '', clave: '', descripcion: '' })
  const [saving,      setSaving]      = useState(false)

  const fetchCatalogs = async () => {
    setLoading(true)
    try {
      const res = await catalogsService.list({ tipo: activeType, search, page, limit: 10 })
      setData(res.data.data)
      setTotal(res.data.pagination.total)
    } catch (error) {
      toast.error(extractAxiosError(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCatalogs() }, [activeType, search, page])

  const handleTabChange = (tabId) => {
    const tab = TABS.find((t) => t.id === tabId)
    setActiveTab(tab.id)
    setActiveType(tab.types[0])
    setPage(1)
    setSearch('')
  }

  const handleSubTabChange = (type) => {
    setActiveType(type)
    setPage(1)
    setSearch('')
  }

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item)
      setForm({ nombre: item.nombre, clave: item.clave || '', descripcion: item.descripcion || '' })
    } else {
      setEditingItem(null)
      setForm({ nombre: '', clave: '', descripcion: '' })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nombre) return toast.error('El nombre es requerido')
    setSaving(true)
    try {
      const payload = { ...form, tipo: activeType }
      if (editingItem) {
        await catalogsService.update(editingItem._id, payload)
        toast.success('Registro actualizado')
      } else {
        await catalogsService.create(payload)
        toast.success('Registro creado')
      }
      setIsModalOpen(false)
      fetchCatalogs()
    } catch (error) {
      toast.error(extractAxiosError(error))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      await catalogsService.setStatus(id, newStatus)
      toast.success(`Registro ${STATUS_LABELS[newStatus].toLowerCase()}`)
      fetchCatalogs()
    } catch (error) {
      toast.error(extractAxiosError(error))
    }
  }

  const columns = [
    { key: 'clave',  label: 'Clave',  sortable: true, width: '15%' },
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'status', label: 'Estado', render: (val) => <Badge value={val} dot /> },
    { key: 'createdAt', label: 'Creado', render: (val) => formatDate(val) },
    {
      key: 'actions', label: '', width: '100px',
      render: (_, row) => (
        <div className={styles.actions}>
          {canEdit && (
            <>
              <button className={styles.actionBtn} onClick={() => handleOpenModal(row)}>Editar</button>
              <button
                className={`${styles.actionBtn} ${row.status === 'ACTIVE' ? styles.textDanger : styles.textSuccess}`}
                onClick={() => handleToggleStatus(row._id, row.status)}
              >
                {row.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
              </button>
            </>
          )}
        </div>
      ),
    },
  ]

  const activeTabObj = TABS.find((t) => t.id === activeTab)

  return (
    <PageWrapper title="Configuración Maestra" subtitle="Administración de catálogos base del CRM">
      <div className={styles.container}>

        {/* Tabs principales */}
        <div className={styles.tabsContainer}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-tabs (tipos de catálogo) */}
        <div className={styles.subTabsContainer}>
          {activeTabObj.types.map((type) => (
            <button
              key={type}
              className={`${styles.subTab} ${activeType === type ? styles.activeSubTab : ''}`}
              onClick={() => handleSubTabChange(type)}
            >
              {CATALOG_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        {/* DataGrid */}
        <div className="card">
          <DataGrid
            columns={columns}
            data={data}
            loading={loading}
            searchValue={search}
            onSearch={setSearch}
            onRefresh={fetchCatalogs}
            onCreate={canCreate(MODULES.CONFIG) ? () => handleOpenModal() : undefined}
            createLabel="Nuevo Registro"
            pagination={{ page, limit: 10, total, totalPages: Math.ceil(total / 10) }}
            onPageChange={setPage}
            emptyMessage={`No hay registros en ${CATALOG_TYPE_LABELS[activeType]}.`}
          />
        </div>
      </div>

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Editar ${CATALOG_TYPE_LABELS[activeType]}` : `Nuevo ${CATALOG_TYPE_LABELS[activeType]}`}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button loading={saving} onClick={handleSubmit}>Guardar</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Nombre"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Ej. Sector Tecnológico"
            autoFocus
          />
          <Input
            label="Clave (Opcional)"
            value={form.clave}
            onChange={(e) => setForm({ ...form, clave: e.target.value })}
            placeholder="Ej. SEC-TEC"
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              style={{
                background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)',
                borderRadius: '8px', padding: '12px', color: 'var(--color-text-primary)', minHeight: '80px',
                fontFamily: 'inherit', resize: 'vertical'
              }}
              placeholder="Descripción breve..."
            />
          </div>
        </form>
      </Modal>

    </PageWrapper>
  )
}

export default ConfigMaestra
