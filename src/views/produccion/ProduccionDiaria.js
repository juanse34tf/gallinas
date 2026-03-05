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
  CSpinner
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const ProduccionDiaria = () => {
  const [registros, setRegistros] = useState([])
  const [lotesActivos, setLotesActivos] = useState([])
  const [tiposHuevo, setTiposHuevo] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingRegistro, setEditingRegistro] = useState(null)
  const [alert, setAlert] = useState(null)
  const [formData, setFormData] = useState({
    id_lote: '',
    fecha_conteo: new Date().toISOString().split('T')[0],
    cantidad_buenos: '',
    cantidad_danados: '',
    id_tipo_huevo: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [produccionData, lotesData, tiposData] = await Promise.all([
        gestionService.listarProduccion(),
        gestionService.ejecutarAccion('produccion', 'lotes-activos'),
        gestionService.ejecutarAccion('produccion', 'tipos-huevo')
      ])
      setRegistros(produccionData)
      setLotesActivos(lotesData)
      setTiposHuevo(tiposData)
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
    setEditingRegistro(null)
    setFormData({
      id_lote: '',
      fecha_conteo: new Date().toISOString().split('T')[0],
      cantidad_buenos: '',
      cantidad_danados: '',
      id_tipo_huevo: ''
    })
    setShowModal(true)
  }

  const handleEdit = (registro) => {
    setEditingRegistro(registro)
    setFormData({
      id_conteo_huevo: registro.id_conteo_huevo,
      id_lote: registro.id_lote,
      fecha_conteo: registro.fecha_conteo,
      cantidad_buenos: registro.cantidad_buenos,
      cantidad_danados: registro.cantidad_danados,
      id_tipo_huevo: registro.id_tipo_huevo || ''
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingRegistro) {
        await gestionService.actualizarProduccion(formData)
        showAlert('Registro de producción actualizado exitosamente', 'success')
      } else {
        await gestionService.crearProduccion(formData)
        showAlert('Registro de producción creado exitosamente', 'success')
      }
      setShowModal(false)
      loadData()
    } catch (error) {
      showAlert('Error al guardar registro: ' + error.message, 'danger')
    }
  }

  const handleDelete = async (registro) => {
    if (window.confirm(`¿Estás seguro de eliminar la producción del ${registro.fecha_conteo}?`)) {
      try {
        await gestionService.ejecutarAccion('produccion', 'eliminar', { id_conteo_huevo: registro.id_conteo_huevo })
        showAlert('Producción eliminada exitosamente', 'success')
        loadData()
      } catch (error) {
        showAlert('Error al eliminar producción: ' + error.message, 'danger')
      }
    }
  }

  const getTotalHuevos = (buenos, rotos) => {
    return parseInt(buenos || 0) + parseInt(rotos || 0)
  }

  return (
    <>
      <CRow>
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Producción Diaria de Huevos</h4>
              <CButton color="primary" onClick={handleCreate}>
                <CIcon icon={cilPlus} className="me-2" />
                Registrar Producción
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
                    <CTableHeaderCell>Buenos</CTableHeaderCell>
                    <CTableHeaderCell>Dañados</CTableHeaderCell>
                    <CTableHeaderCell>Total</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        <CSpinner size="sm" /> Cargando producción...
                      </CTableDataCell>
                    </CTableRow>
                  ) : registros.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        No hay registros de producción
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    registros.map((registro) => (
                      <CTableRow key={registro.id_conteo_huevo}>
                        <CTableDataCell>{registro.fecha_conteo}</CTableDataCell>
                        <CTableDataCell>{registro.lote_nombre}</CTableDataCell>
                        <CTableDataCell>{registro.cantidad_buenos}</CTableDataCell>
                        <CTableDataCell>{registro.cantidad_danados}</CTableDataCell>
                        <CTableDataCell>
                          <strong>{getTotalHuevos(registro.cantidad_buenos, registro.cantidad_danados)}</strong>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="info"
                            size="sm"
                            onClick={() => handleEdit(registro)}
                            className="me-2"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            size="sm"
                            onClick={() => handleDelete(registro)}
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
            {editingRegistro ? 'Editar Producción' : 'Registrar Producción'}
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
                    <option value="">Seleccionar lote activo</option>
                    {lotesActivos.map(lote => (
                      <option key={lote.id_lote} value={lote.id_lote}>
                        Lote {lote.fecha_creo} - {lote.cantidad} gallinas
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Fecha</CFormLabel>
                  <CFormInput
                    type="date"
                    value={formData.fecha_conteo}
                    onChange={(e) => setFormData({...formData, fecha_conteo: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Huevos Buenos</CFormLabel>
                  <CFormInput
                    type="number"
                    min="0"
                    value={formData.cantidad_buenos}
                    onChange={(e) => setFormData({...formData, cantidad_buenos: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Huevos Dañados</CFormLabel>
                  <CFormInput
                    type="number"
                    min="0"
                    value={formData.cantidad_danados}
                    onChange={(e) => setFormData({...formData, cantidad_danados: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={12}>
                <div className="mb-3">
                  <CFormLabel>Tipo de Huevo</CFormLabel>
                  <CFormSelect
                    value={formData.id_tipo_huevo}
                    onChange={(e) => setFormData({...formData, id_tipo_huevo: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar tipo de huevo</option>
                    {tiposHuevo.map(tipo => (
                      <option key={tipo.id_tipo_huevo} value={tipo.id_tipo_huevo}>
                        {tipo.descripcion}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </CCol>
            </CRow>
            {formData.cantidad_buenos && formData.cantidad_danados && (
              <div className="mb-3">
                <strong>Total de huevos: {getTotalHuevos(formData.cantidad_buenos, formData.cantidad_danados)}</strong>
              </div>
            )}
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit">
              {editingRegistro ? 'Actualizar' : 'Registrar'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default ProduccionDiaria