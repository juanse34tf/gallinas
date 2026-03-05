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
  CBadge,
  CAlert,
  CSpinner
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const AlimentacionManager = () => {
  const [alimentacion, setAlimentacion] = useState([])
  const [lotes, setLotes] = useState([])
  const [tiposAlimento, setTiposAlimento] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingAlimentacion, setEditingAlimentacion] = useState(null)
  const [alert, setAlert] = useState(null)
  const [formData, setFormData] = useState({
    id_lote: '',
    fecha: new Date().toISOString().split('T')[0],
    tipo_alimento: '',
    cantidad_kg: '',
    costo_total: '',
    observaciones: '',
    id_estado: 1
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [alimentacionData, lotesData, tiposData] = await Promise.all([
        gestionService.listarAlimentacion(),
        gestionService.obtenerLotesActivos(),
        gestionService.obtenerTiposAlimento()
      ])
      setAlimentacion(alimentacionData)
      setLotes(lotesData)
      setTiposAlimento(tiposData)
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
    setEditingAlimentacion(null)
    setFormData({
      id_lote: '',
      fecha: new Date().toISOString().split('T')[0],
      tipo_alimento: '',
      cantidad_kg: '',
      costo_total: '',
      observaciones: '',
      id_estado: 1
    })
    setShowModal(true)
  }

  const handleEdit = (item) => {
    setEditingAlimentacion(item)
    setFormData({
      id_alimento: item.id_alimento,
      id_lote: item.id_lote,
      fecha: item.fecha,
      tipo_alimento: item.codigo_alimento,
      cantidad_kg: item.cantidad_kg,
      costo_total: '',
      observaciones: '',
      id_estado: item.id_estado || 1
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingAlimentacion) {
        await gestionService.actualizarAlimentacion(formData)
        showAlert('Alimentación actualizada exitosamente', 'success')
      } else {
        await gestionService.crearAlimentacion(formData)
        showAlert('Alimentación registrada exitosamente', 'success')
      }
      setShowModal(false)
      loadData()
    } catch (error) {
      showAlert('Error al guardar alimentación: ' + error.message, 'danger')
    }
  }

  const handleDelete = async (item) => {
    if (window.confirm(`¿Estás seguro de eliminar el registro de alimentación?`)) {
      try {
        await gestionService.eliminarAlimentacion(item.id_alimento)
        showAlert('Alimentación eliminada exitosamente', 'success')
        loadData()
      } catch (error) {
        showAlert('Error al eliminar alimentación: ' + error.message, 'danger')
      }
    }
  }

  const getTotalKilos = () => {
    return alimentacion.reduce((total, item) => total + parseFloat(item.cantidad_kg || 0), 0)
  }

  const getEstadoBadge = (estado) => {
    const color = estado === 'ACTIVO' ? 'success' : estado === 'FINALIZADO' ? 'danger' : 'warning'
    return (
      <CBadge color={color}>
        {estado}
      </CBadge>
    )
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <CCard>
            <CCardBody>
              <CRow>
                <CCol md={4}>
                  <h5>Total Registros</h5>
                  <h3 className="text-primary">{alimentacion.length}</h3>
                </CCol>
                <CCol md={4}>
                  <h5>Total Kilos</h5>
                  <h3 className="text-info">{getTotalKilos().toFixed(2)} kg</h3>
                </CCol>
                <CCol md={4}>
                  <h5>Lotes Activos</h5>
                  <h3 className="text-success">{lotes.length}</h3>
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
              <h4 className="mb-0">Control de Alimentación</h4>
              <CButton color="primary" onClick={handleCreate}>
                <CIcon icon={cilPlus} className="me-2" />
                Registrar Alimentación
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
                    <CTableHeaderCell>Lote</CTableHeaderCell>
                    <CTableHeaderCell>Tipo Alimento</CTableHeaderCell>
                    <CTableHeaderCell>Cantidad (kg)</CTableHeaderCell>
                    <CTableHeaderCell>Estado</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="7" className="text-center">
                        <CSpinner size="sm" /> Cargando alimentación...
                      </CTableDataCell>
                    </CTableRow>
                  ) : alimentacion.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="7" className="text-center">
                        No hay registros de alimentación
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    alimentacion.map((item) => (
                      <CTableRow key={item.id_alimento}>
                        <CTableDataCell>{item.fecha}</CTableDataCell>
                        <CTableDataCell>{item.lote_nombre}</CTableDataCell>
                        <CTableDataCell>{item.tipo_alimento}</CTableDataCell>
                        <CTableDataCell>{item.cantidad_kg} kg</CTableDataCell>
                        <CTableDataCell>{getEstadoBadge(item.estado_nombre)}</CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="info"
                            size="sm"
                            onClick={() => handleEdit(item)}
                            className="me-2"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            size="sm"
                            onClick={() => handleDelete(item)}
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
            {editingAlimentacion ? 'Editar Alimentación' : 'Registrar Alimentación'}
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Lote</CFormLabel>
                  <CFormSelect
                    value={formData.id_lote}
                    onChange={(e) => setFormData({...formData, id_lote: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar lote</option>
                    {lotes.map(lote => (
                      <option key={lote.id_lote} value={lote.id_lote}>
                        Lote {lote.fecha_creo} - {lote.cantidad} gallinas
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Tipo de Alimento</CFormLabel>
                  <CFormSelect
                    value={formData.tipo_alimento}
                    onChange={(e) => setFormData({...formData, tipo_alimento: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    {tiposAlimento.map((tipo, index) => (
                      <option key={`tipo-${index}`} value={tipo.codigo}>
                        {tipo.descripcion}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </CCol>
            </CRow>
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
                  <CFormLabel>Cantidad (kg)</CFormLabel>
                  <CFormInput
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.cantidad_kg}
                    onChange={(e) => setFormData({...formData, cantidad_kg: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Estado</CFormLabel>
                  <CFormSelect
                    value={formData.id_estado}
                    onChange={(e) => setFormData({...formData, id_estado: parseInt(e.target.value)})}
                  >
                    <option value={1}>Activo</option>
                    <option value={2}>Finalizado</option>
                  </CFormSelect>
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Observaciones</CFormLabel>
                  <CFormInput
                    type="text"
                    value={formData.observaciones}
                    onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                    placeholder="Observaciones adicionales (opcional)"
                  />
                </div>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit">
              {editingAlimentacion ? 'Actualizar' : 'Registrar'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default AlimentacionManager