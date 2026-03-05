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
  CFormTextarea,
  CAlert,
  CSpinner
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const VentasManager = () => {
  const [ventas, setVentas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingVenta, setEditingVenta] = useState(null)
  const [alert, setAlert] = useState(null)
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    cliente: '',
    cantidad_panales: '',
    precio_panal: '',
    total_venta: '',
    observaciones: ''
  })

  useEffect(() => {
    loadVentas()
  }, [])

  const loadVentas = async () => {
    try {
      setLoading(true)
      const data = await gestionService.listarVentas()
      setVentas(data)
    } catch (error) {
      showAlert('Error al cargar ventas: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const calcularTotal = (cantidad, precio) => {
    const total = parseFloat(cantidad || 0) * parseFloat(precio || 0)
    return total.toFixed(2)
  }

  const handleCreate = () => {
    setEditingVenta(null)
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      cliente: '',
      cantidad_panales: '',
      precio_panal: '',
      total_venta: '',
      observaciones: ''
    })
    setShowModal(true)
  }

  const handleEdit = (venta) => {
    setEditingVenta(venta)
    setFormData({
      id_venta: venta.id_venta,
      fecha: venta.fecha,
      cliente: venta.cliente,
      cantidad_panales: venta.cantidad_panales,
      precio_panal: venta.precio_panal,
      total_venta: venta.total_venta,
      observaciones: venta.observaciones || ''
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const dataToSend = {
      ...formData,
      total_venta: calcularTotal(formData.cantidad_panales, formData.precio_panal)
    }
    
    try {
      if (editingVenta) {
        await gestionService.actualizarVenta(dataToSend)
        showAlert('Venta actualizada exitosamente', 'success')
      } else {
        await gestionService.crearVenta(dataToSend)
        showAlert('Venta registrada exitosamente', 'success')
      }
      setShowModal(false)
      loadVentas()
    } catch (error) {
      showAlert('Error al guardar venta: ' + error.message, 'danger')
    }
  }

  const handleDelete = async (venta) => {
    if (window.confirm(`¿Estás seguro de eliminar la venta a ${venta.cliente}?`)) {
      try {
        await gestionService.eliminarVenta(venta.id_venta)
        showAlert('Venta eliminada exitosamente', 'success')
        loadVentas()
      } catch (error) {
        showAlert('Error al eliminar venta: ' + error.message, 'danger')
      }
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount)
  }

  return (
    <>
      <CRow>
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Gestión de Ventas</h4>
              <CButton color="primary" onClick={handleCreate}>
                <CIcon icon={cilPlus} className="me-2" />
                Nueva Venta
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
                    <CTableHeaderCell>Cliente</CTableHeaderCell>
                    <CTableHeaderCell>Panales</CTableHeaderCell>
                    <CTableHeaderCell>Precio/Panal</CTableHeaderCell>
                    <CTableHeaderCell>Total</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        <CSpinner size="sm" /> Cargando ventas...
                      </CTableDataCell>
                    </CTableRow>
                  ) : ventas.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="6" className="text-center">
                        No hay ventas registradas
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    ventas.map((venta) => (
                      <CTableRow key={venta.id_venta}>
                        <CTableDataCell>
                          {venta.fecha ? new Date(venta.fecha).toLocaleDateString('es-CO') : ''}
                        </CTableDataCell>
                        <CTableDataCell>{venta.cliente}</CTableDataCell>
                        <CTableDataCell>{venta.cantidad_panales}</CTableDataCell>
                        <CTableDataCell>{formatCurrency(venta.precio_panal)}</CTableDataCell>
                        <CTableDataCell>
                          <strong>{formatCurrency(venta.total_venta)}</strong>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="info"
                            size="sm"
                            onClick={() => handleEdit(venta)}
                            className="me-2"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            size="sm"
                            onClick={() => handleDelete(venta)}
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
            {editingVenta ? 'Editar Venta' : 'Nueva Venta'}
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
                  <CFormLabel>Cliente</CFormLabel>
                  <CFormInput
                    value={formData.cliente}
                    onChange={(e) => setFormData({...formData, cliente: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={4}>
                <div className="mb-3">
                  <CFormLabel>Cantidad de Panales</CFormLabel>
                  <CFormInput
                    type="number"
                    min="1"
                    value={formData.cantidad_panales}
                    onChange={(e) => setFormData({...formData, cantidad_panales: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={4}>
                <div className="mb-3">
                  <CFormLabel>Precio por Panal</CFormLabel>
                  <CFormInput
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precio_panal}
                    onChange={(e) => setFormData({...formData, precio_panal: e.target.value})}
                    required
                  />
                </div>
              </CCol>
              <CCol md={4}>
                <div className="mb-3">
                  <CFormLabel>Total</CFormLabel>
                  <CFormInput
                    value={formatCurrency(calcularTotal(formData.cantidad_panales, formData.precio_panal))}
                    disabled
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
              {editingVenta ? 'Actualizar' : 'Registrar'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default VentasManager