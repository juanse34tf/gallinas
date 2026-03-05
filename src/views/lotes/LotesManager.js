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
  CSpinner,
  CFormTextarea
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const LotesManager = () => {
  const [lotes, setLotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingLote, setEditingLote] = useState(null)
  const [alert, setAlert] = useState(null)
  const [formData, setFormData] = useState({
    cantidad: '',
    fecha_inicio: '',
    fecha_fin: '0000-00-00',
    id_estado: 1
  })

  useEffect(() => {
    loadLotes()
  }, [])

  const loadLotes = async () => {
    try {
      setLoading(true)
      const data = await gestionService.listarLotes()
      setLotes(data)
    } catch (error) {
      showAlert('Error al cargar lotes: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreate = () => {
    setEditingLote(null)
    setFormData({
      cantidad: '',
      fecha_inicio: '',
      fecha_fin: '0000-00-00',
      id_estado: 1
    })
    setShowModal(true)
  }

  const handleEdit = (lote) => {
    setEditingLote(lote)
    setFormData({
      id_lote: lote.id_lote,
      cantidad: lote.cantidad,
      fecha_inicio: lote.fecha_inicio,
      fecha_fin: lote.fecha_fin,
      id_estado: lote.id_estado
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const dataToSend = {
        ...formData,
        fecha_fin: formData.fecha_fin || '0000-00-00'
      }
      
      if (editingLote) {
        await gestionService.actualizarLote(dataToSend)
        showAlert('Lote actualizado exitosamente', 'success')
      } else {
        await gestionService.crearLote(dataToSend)
        showAlert('Lote creado exitosamente', 'success')
      }
      setShowModal(false)
      loadLotes()
    } catch (error) {
      showAlert('Error al guardar lote: ' + error.message, 'danger')
    }
  }

  const handleDelete = async (lote) => {
    const loteNombre = `Lote ${new Date(lote.fecha_creo).toLocaleDateString()}`
    if (window.confirm(`¿Estás seguro de eliminar ${loteNombre}?`)) {
      try {
        await gestionService.eliminarLote(lote.id_lote)
        showAlert('Lote eliminado exitosamente', 'success')
        loadLotes()
      } catch (error) {
        showAlert('Error al eliminar lote: ' + error.message, 'danger')
      }
    }
  }

  const getEstadoBadge = (estado) => {
    const color = estado === 'ACTIVO' ? 'success' : estado === 'INACTIVO' ? 'warning' : 'secondary'
    return (
      <CBadge color={color}>
        {estado}
      </CBadge>
    )
  }

  return (
    <>
      <CRow>
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Gestión de Lotes</h4>
              <CButton color="primary" onClick={handleCreate}>
                <CIcon icon={cilPlus} className="me-2" />
                Nuevo Lote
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
                    <CTableHeaderCell>Lote</CTableHeaderCell>
                    <CTableHeaderCell>Cantidad</CTableHeaderCell>
                    <CTableHeaderCell>Fecha Inicio</CTableHeaderCell>
                    <CTableHeaderCell>Fecha Fin</CTableHeaderCell>
                    <CTableHeaderCell>Estado</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        <CSpinner size="sm" /> Cargando lotes...
                      </CTableDataCell>
                    </CTableRow>
                  ) : lotes.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        No hay lotes registrados
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    lotes.map((lote) => (
                      <CTableRow key={lote.id_lote}>
                        <CTableDataCell>Lote {new Date(lote.fecha_creo).toLocaleDateString()}</CTableDataCell>
                        <CTableDataCell>{lote.cantidad}</CTableDataCell>
                        <CTableDataCell>{lote.fecha_inicio}</CTableDataCell>
                        <CTableDataCell>{lote.fecha_fin || 'No definida'}</CTableDataCell>
                        <CTableDataCell>{getEstadoBadge(lote.estado_desc)}</CTableDataCell>
                      <CTableDataCell>
                        <CButton
                          color="info"
                          size="sm"
                          onClick={() => handleEdit(lote)}
                          className="me-2"
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton
                          color="danger"
                          size="sm"
                          onClick={() => handleDelete(lote)}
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
            {editingLote ? 'Editar Lote' : 'Nuevo Lote'}
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Cantidad de Gallinas</CFormLabel>
                  <CFormInput
                    type="number"
                    value={formData.cantidad}
                    onChange={(e) => setFormData({...formData, cantidad: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Estado</CFormLabel>
                  <CFormSelect
                    value={formData.id_estado}
                    onChange={(e) => setFormData({...formData, id_estado: parseInt(e.target.value)})}
                  >
                    <option value={1}>ACTIVO</option>
                    <option value={2}>INACTIVO</option>
                    <option value={3}>FINALIZADO</option>
                  </CFormSelect>
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Fecha de Inicio</CFormLabel>
                  <CFormInput
                    type="date"
                    value={formData.fecha_inicio}
                    onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Fecha de Fin (Opcional)</CFormLabel>
                  <CFormInput
                    type="date"
                    value={formData.fecha_fin}
                    onChange={(e) => setFormData({...formData, fecha_fin: e.target.value})}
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
              {editingLote ? 'Actualizar' : 'Crear'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default LotesManager