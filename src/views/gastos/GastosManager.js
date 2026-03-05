import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CAlert,
  CSpinner,
  CBadge
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const GastosManager = () => {
  const [gastos, setGastos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingGasto, setEditingGasto] = useState(null)
  const [alert, setAlert] = useState(null)
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    descripcion: '',
    monto: '',
    id_categoria: '',
    observaciones: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [gastosData, categoriasData] = await Promise.all([
        gestionService.listarGastos(),
        gestionService.listarCategoriasGasto()
      ])
      setGastos(gastosData)
      setCategorias(categoriasData)
    } catch (error) {
      showAlert('Error al cargar datos: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreate = () => {
    setEditingGasto(null)
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      descripcion: '',
      monto: '',
      id_categoria: '',
      observaciones: ''
    })
    setShowModal(true)
  }

  const handleEdit = (gasto) => {
    setEditingGasto(gasto)
    setFormData({
      id_gasto: gasto.id_gasto,
      fecha: gasto.fecha,
      descripcion: gasto.descripcion,
      monto: gasto.monto,
      id_categoria: gasto.id_categoria,
      observaciones: gasto.observaciones || ''
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingGasto) {
        await gestionService.actualizarGasto(formData)
        showAlert('Gasto actualizado exitosamente', 'success')
      } else {
        await gestionService.crearGasto(formData)
        showAlert('Gasto registrado exitosamente', 'success')
      }
      setShowModal(false)
      loadData()
    } catch (error) {
      showAlert('Error al guardar gasto: ' + error.message, 'danger')
    }
  }

  const handleDelete = async (gasto) => {
    if (window.confirm(`¿Estás seguro de eliminar el gasto "${gasto.descripcion}"?`)) {
      try {
        await gestionService.eliminarGasto(gasto.id_gasto)
        showAlert('Gasto eliminado exitosamente', 'success')
        loadData()
      } catch (error) {
        showAlert('Error al eliminar gasto: ' + error.message, 'danger')
      }
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount)
  }

  const getCategoriaColor = (categoria) => {
    const colors = {
      'Alimentación': 'success',
      'Medicamentos': 'info',
      'Mantenimiento': 'warning',
      'Servicios': 'primary',
      'Otros': 'secondary'
    }
    return colors[categoria] || 'secondary'
  }

  const getTotalGastos = () => {
    return gastos.reduce((total, gasto) => total + parseFloat(gasto.monto), 0)
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <CCard>
            <CCardBody>
              <CRow>
                <CCol md={6}>
                  <h5>Total de Gastos</h5>
                  <h3 className="text-danger">{formatCurrency(getTotalGastos())}</h3>
                </CCol>
                <CCol md={6}>
                  <h5>Gastos por Categoría</h5>
                  {categorias.map(categoria => {
                    const totalCategoria = gastos
                      .filter(g => g.id_categoria === categoria.id_categoria)
                      .reduce((sum, g) => sum + parseFloat(g.monto), 0)
                    return (
                      <div key={categoria.id_categoria} className="d-flex justify-content-between">
                        <span>{categoria.nombre}:</span>
                        <strong>{formatCurrency(totalCategoria)}</strong>
                      </div>
                    )
                  })}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow>
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Gestión de Gastos</h4>
              <CButton color="primary" onClick={handleCreate}>
                <CIcon icon={cilPlus} className="me-2" />
                Nuevo Gasto
              </CButton>
            </CCardHeader>
            <CCardBody>
              {alert && (
                <CAlert color={alert.color} dismissible onClose={() => setAlert(null)}>
                  {alert.message}
                </CAlert>
              )}
              
              <CTable hover responsive>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Fecha</CTableHeaderCell>
                    <CTableHeaderCell>Descripción</CTableHeaderCell>
                    <CTableHeaderCell>Categoría</CTableHeaderCell>
                    <CTableHeaderCell>Monto</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="5" className="text-center">
                        <CSpinner size="sm" /> Cargando gastos...
                      </CTableDataCell>
                    </CTableRow>
                  ) : gastos.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="5" className="text-center">
                        No hay gastos registrados
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    gastos.map((gasto) => (
                      <CTableRow key={gasto.id_gasto}>
                        <CTableDataCell>{gasto.fecha}</CTableDataCell>
                        <CTableDataCell>{gasto.descripcion}</CTableDataCell>
                        <CTableDataCell>
                          <CBadge color={getCategoriaColor(gasto.categoria_nombre)}>
                            {gasto.categoria_nombre}
                          </CBadge>
                        </CTableDataCell>
                        <CTableDataCell>
                          <strong>{formatCurrency(gasto.monto)}</strong>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="info"
                            size="sm"
                            onClick={() => handleEdit(gasto)}
                            className="me-2"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            size="sm"
                            onClick={() => handleDelete(gasto)}
                          >
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </CTableDataCell>
                      </CTableRow>
                    ))
                  )}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CModal visible={showModal} onClose={() => setShowModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>
            {editingGasto ? 'Editar Gasto' : 'Nuevo Gasto'}
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Fecha</CFormLabel>
                  <CFormInput
                    type="date"
                    value={formData.fecha}
                    onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Categoría</CFormLabel>
                  <CFormSelect
                    value={formData.id_categoria}
                    onChange={(e) => setFormData({...formData, id_categoria: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categorias.map(categoria => (
                      <option key={categoria.id_categoria} value={categoria.id_categoria}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={8}>
                <div className="mb-3">
                  <CFormLabel>Descripción</CFormLabel>
                  <CFormInput
                    value={formData.descripcion}
                    onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={4}>
                <div className="mb-3">
                  <CFormLabel>Monto</CFormLabel>
                  <CFormInput
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.monto}
                    onChange={(e) => setFormData({...formData, monto: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            <div className="mb-3">
              <CFormLabel>Observaciones</CFormLabel>
              <CFormTextarea
                rows={3}
                value={formData.observaciones}
                onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                placeholder="Observaciones adicionales..."
              />
            </div>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit">
              {editingGasto ? 'Actualizar' : 'Registrar'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default GastosManager