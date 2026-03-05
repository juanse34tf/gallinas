import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CFormSelect,
  CFormLabel,
  CAlert,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCloudDownload, cilChart } from '@coreui/icons'
import gestionService from '../../services/gestionService'

const ReportesMensuales = () => {
  const [reporteData, setReporteData] = useState(null)
  const [produccionDiaria, setProduccionDiaria] = useState([])
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const meses = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' }
  ]

  const años = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  useEffect(() => {
    loadReporte()
    loadProduccionDiaria()
  }, [selectedMonth, selectedYear])

  const loadReporte = async () => {
    try {
      setLoading(true)
      const data = await gestionService.obtenerReporteMensual(selectedMonth, selectedYear)
      setReporteData(data)
    } catch (error) {
      showAlert('Error al cargar reporte: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const loadProduccionDiaria = async () => {
    try {
      const data = await gestionService.obtenerProduccionDiaria()
      setProduccionDiaria(data)
    } catch (error) {
      console.error('Error al cargar producción diaria:', error)
    }
  }

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount || 0)
  }

  const calcularUtilidad = () => {
    if (!reporteData) return 0
    return parseFloat(reporteData.total_ventas) - parseFloat(reporteData.total_gastos) - parseFloat(reporteData.total_alimentacion)
  }

  const calcularMargenUtilidad = () => {
    if (!reporteData || !reporteData.total_ventas) return 0
    const utilidad = calcularUtilidad()
    return ((utilidad / parseFloat(reporteData.total_ventas)) * 100).toFixed(2)
  }

  const exportarReporte = () => {
    if (!reporteData) return
    
    const mesNombre = meses.find(m => m.value === selectedMonth)?.label
    const csvContent = `Reporte Mensual - ${mesNombre} ${selectedYear}\n\n` +
      `Total Ventas,${reporteData.total_ventas}\n` +
      `Total Gastos,${reporteData.total_gastos}\n` +
      `Total Alimentación,${reporteData.total_alimentacion}\n` +
      `Huevos Buenos,${reporteData.total_huevos_buenos}\n` +
      `Huevos Rotos,${reporteData.total_huevos_rotos}\n` +
      `Utilidad,${calcularUtilidad()}\n` +
      `Margen de Utilidad,${calcularMargenUtilidad()}%`

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reporte_${mesNombre}_${selectedYear}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Reportes Mensuales</h4>
              <div className="d-flex gap-2">
                <CButton color="success" onClick={exportarReporte} disabled={!reporteData}>
                  <CIcon icon={cilCloudDownload} className="me-2" />
                  Exportar
                </CButton>
              </div>
            </CCardHeader>
            <CCardBody>
              {alert && (
                <CAlert color={alert.color} dismissible onClose={() => setAlert(null)}>
                  {alert.message}
                </CAlert>
              )}

              <CRow className="mb-4">
                <CCol md={6}>
                  <CFormLabel>Mes</CFormLabel>
                  <CFormSelect
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  >
                    {meses.map(mes => (
                      <option key={mes.value} value={mes.value}>
                        {mes.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol md={6}>
                  <CFormLabel>Año</CFormLabel>
                  <CFormSelect
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  >
                    {años.map(año => (
                      <option key={año} value={año}>
                        {año}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </CRow>

              {loading ? (
                <div className="text-center">
                  <CSpinner size="lg" />
                  <p>Generando reporte...</p>
                </div>
              ) : reporteData ? (
                <>
                  <CRow className="mb-4">
                    <CCol md={3}>
                      <CCard className="text-center">
                        <CCardBody>
                          <h5>Ventas Totales</h5>
                          <h3 className="text-success">{formatCurrency(reporteData.total_ventas)}</h3>
                        </CCardBody>
                      </CCard>
                    </CCol>
                    <CCol md={3}>
                      <CCard className="text-center">
                        <CCardBody>
                          <h5>Gastos Totales</h5>
                          <h3 className="text-danger">{formatCurrency(reporteData.total_gastos)}</h3>
                        </CCardBody>
                      </CCard>
                    </CCol>
                    <CCol md={3}>
                      <CCard className="text-center">
                        <CCardBody>
                          <h5>Alimentación</h5>
                          <h3 className="text-warning">{formatCurrency(reporteData.total_alimentacion)}</h3>
                        </CCardBody>
                      </CCard>
                    </CCol>
                    <CCol md={3}>
                      <CCard className="text-center">
                        <CCardBody>
                          <h5>Utilidad</h5>
                          <h3 className={calcularUtilidad() >= 0 ? 'text-success' : 'text-danger'}>
                            {formatCurrency(calcularUtilidad())}
                          </h3>
                          <small>Margen: {calcularMargenUtilidad()}%</small>
                        </CCardBody>
                      </CCard>
                    </CCol>
                  </CRow>

                  <CRow className="mb-4">
                    <CCol md={6}>
                      <CCard>
                        <CCardHeader>
                          <h5>Producción de Huevos</h5>
                        </CCardHeader>
                        <CCardBody>
                          <div className="d-flex justify-content-between mb-2">
                            <span>Huevos Buenos:</span>
                            <strong>{reporteData.total_huevos_buenos}</strong>
                          </div>
                          <div className="d-flex justify-content-between mb-2">
                            <span>Huevos Rotos:</span>
                            <strong>{reporteData.total_huevos_rotos}</strong>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span>Total Producido:</span>
                            <strong>{parseInt(reporteData.total_huevos_buenos) + parseInt(reporteData.total_huevos_rotos)}</strong>
                          </div>
                          <div className="mt-2">
                            <small>
                              Eficiencia: {
                                ((parseInt(reporteData.total_huevos_buenos) / 
                                  (parseInt(reporteData.total_huevos_buenos) + parseInt(reporteData.total_huevos_rotos))) * 100).toFixed(2)
                              }%
                            </small>
                          </div>
                        </CCardBody>
                      </CCard>
                    </CCol>
                    <CCol md={6}>
                      <CCard>
                        <CCardHeader>
                          <h5>Análisis Financiero</h5>
                        </CCardHeader>
                        <CCardBody>
                          <div className="d-flex justify-content-between mb-2">
                            <span>Ingresos:</span>
                            <strong className="text-success">{formatCurrency(reporteData.total_ventas)}</strong>
                          </div>
                          <div className="d-flex justify-content-between mb-2">
                            <span>Egresos:</span>
                            <strong className="text-danger">
                              {formatCurrency(parseFloat(reporteData.total_gastos) + parseFloat(reporteData.total_alimentacion))}
                            </strong>
                          </div>
                          <hr />
                          <div className="d-flex justify-content-between">
                            <span><strong>Resultado:</strong></span>
                            <strong className={calcularUtilidad() >= 0 ? 'text-success' : 'text-danger'}>
                              {formatCurrency(calcularUtilidad())}
                            </strong>
                          </div>
                        </CCardBody>
                      </CCard>
                    </CCol>
                  </CRow>
                </>
              ) : (
                <div className="text-center">
                  <p>No hay datos disponibles para el período seleccionado</p>
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {produccionDiaria.length > 0 && (
        <CRow>
          <CCol>
            <CCard>
              <CCardHeader>
                <h5>Producción Diaria (Últimos 30 días)</h5>
              </CCardHeader>
              <CCardBody>
                <CTable hover responsive>
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Fecha</CTableHeaderCell>
                      <CTableHeaderCell>Huevos Buenos</CTableHeaderCell>
                      <CTableHeaderCell>Huevos Rotos</CTableHeaderCell>
                      <CTableHeaderCell>Total</CTableHeaderCell>
                      <CTableHeaderCell>Eficiencia</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {produccionDiaria.map((dia, index) => {
                      const total = parseInt(dia.huevos_buenos) + parseInt(dia.huevos_rotos)
                      const eficiencia = total > 0 ? ((parseInt(dia.huevos_buenos) / total) * 100).toFixed(2) : 0
                      return (
                        <CTableRow key={index}>
                          <CTableDataCell>{dia.fecha}</CTableDataCell>
                          <CTableDataCell>{dia.huevos_buenos}</CTableDataCell>
                          <CTableDataCell>{dia.huevos_rotos}</CTableDataCell>
                          <CTableDataCell><strong>{total}</strong></CTableDataCell>
                          <CTableDataCell>{eficiencia}%</CTableDataCell>
                        </CTableRow>
                      )
                    })}
                  </CTableBody>
                </CTable>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      )}
    </>
  )
}

export default ReportesMensuales