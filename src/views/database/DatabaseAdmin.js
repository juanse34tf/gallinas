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
  CForm,
  CFormTextarea,
  CAlert,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CBadge
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilStorage, cilCode, cilList } from '@coreui/icons'

const DatabaseAdmin = () => {
  const [activeTab, setActiveTab] = useState('tables')
  const [tables, setTables] = useState([])
  const [tableData, setTableData] = useState([])
  const [selectedTable, setSelectedTable] = useState('')
  const [sqlQuery, setSqlQuery] = useState('')
  const [queryResult, setQueryResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    loadTables()
  }, [])

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const loadTables = async () => {
    try {
      setLoading(true)
      // Simulando datos de RDS
      const mockTables = [
        {
          name: 'usuarios',
          rows: 25,
          columns: [
            { Field: 'id', Type: 'int(11)', Null: 'NO', Key: 'PRI' },
            { Field: 'email', Type: 'varchar(255)', Null: 'NO', Key: 'UNI' },
            { Field: 'nombre', Type: 'varchar(100)', Null: 'YES', Key: '' },
            { Field: 'created_at', Type: 'timestamp', Null: 'NO', Key: '' }
          ]
        },
        {
          name: 'lotes',
          rows: 150,
          columns: [
            { Field: 'id', Type: 'int(11)', Null: 'NO', Key: 'PRI' },
            { Field: 'numero_lote', Type: 'varchar(50)', Null: 'NO', Key: 'UNI' },
            { Field: 'fecha_inicio', Type: 'date', Null: 'NO', Key: '' },
            { Field: 'cantidad_gallinas', Type: 'int(11)', Null: 'NO', Key: '' }
          ]
        },
        {
          name: 'produccion',
          rows: 500,
          columns: [
            { Field: 'id', Type: 'int(11)', Null: 'NO', Key: 'PRI' },
            { Field: 'lote_id', Type: 'int(11)', Null: 'NO', Key: 'MUL' },
            { Field: 'fecha', Type: 'date', Null: 'NO', Key: '' },
            { Field: 'huevos_producidos', Type: 'int(11)', Null: 'NO', Key: '' }
          ]
        }
      ]
      setTables(mockTables)
    } catch (error) {
      showAlert('Error cargando tablas: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const loadTableData = async (tableName) => {
    try {
      setLoading(true)
      setSelectedTable(tableName)
      
      // Datos simulados según la tabla
      const mockData = {
        usuarios: [
          { id: 1, email: 'admin@gallinas.com', nombre: 'Administrador', created_at: '2024-01-15' },
          { id: 2, email: 'user@gallinas.com', nombre: 'Usuario Test', created_at: '2024-01-16' }
        ],
        lotes: [
          { id: 1, numero_lote: 'L001', fecha_inicio: '2024-01-01', cantidad_gallinas: 100 },
          { id: 2, numero_lote: 'L002', fecha_inicio: '2024-01-15', cantidad_gallinas: 150 }
        ],
        produccion: [
          { id: 1, lote_id: 1, fecha: '2024-01-20', huevos_producidos: 85 },
          { id: 2, lote_id: 1, fecha: '2024-01-21', huevos_producidos: 90 }
        ]
      }
      
      setTableData(mockData[tableName] || [])
    } catch (error) {
      showAlert('Error cargando datos: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const executeQuery = async () => {
    if (!sqlQuery.trim()) {
      showAlert('Ingresa una consulta SQL', 'warning')
      return
    }

    try {
      setLoading(true)
      // Simulación de resultado de consulta
      const mockResult = [
        { count: 25, table_name: 'usuarios' },
        { count: 150, table_name: 'lotes' },
        { count: 500, table_name: 'produccion' }
      ]
      setQueryResult(mockResult)
      showAlert('Consulta ejecutada exitosamente', 'success')
    } catch (error) {
      showAlert('Error ejecutando consulta: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const renderTableData = () => {
    if (!tableData.length) return <p>No hay datos para mostrar</p>

    const columns = Object.keys(tableData[0])
    
    return (
      <CTable hover responsive>
        <CTableHead>
          <CTableRow>
            {columns.map(col => (
              <CTableHeaderCell key={col}>{col}</CTableHeaderCell>
            ))}
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {tableData.map((row, idx) => (
            <CTableRow key={idx}>
              {columns.map(col => (
                <CTableDataCell key={col}>
                  {row[col]?.toString() || ''}
                </CTableDataCell>
              ))}
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>
    )
  }

  const renderQueryResult = () => {
    if (!queryResult) return null

    if (Array.isArray(queryResult) && queryResult.length > 0) {
      const columns = Object.keys(queryResult[0])
      return (
        <CTable hover responsive>
          <CTableHead>
            <CTableRow>
              {columns.map(col => (
                <CTableHeaderCell key={col}>{col}</CTableHeaderCell>
              ))}
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {queryResult.map((row, idx) => (
              <CTableRow key={idx}>
                {columns.map(col => (
                  <CTableDataCell key={col}>
                    {row[col]?.toString() || ''}
                  </CTableDataCell>
                ))}
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
      )
    }

    return <pre>{JSON.stringify(queryResult, null, 2)}</pre>
  }

  return (
    <CRow>
      <CCol>
        <CCard>
          <CCardHeader>
            <CIcon icon={cilStorage} className="me-2" />
            Administrador de Base de Datos RDS
          </CCardHeader>
          <CCardBody>
            {alert && (
              <CAlert color={alert.color} dismissible onClose={() => setAlert(null)}>
                {alert.message}
              </CAlert>
            )}

            <CNav variant="tabs" className="mb-3">
              <CNavItem>
                <CNavLink
                  active={activeTab === 'tables'}
                  onClick={() => setActiveTab('tables')}
                >
                  <CIcon icon={cilList} className="me-2" />
                  Tablas
                </CNavLink>
              </CNavItem>
              <CNavItem>
                <CNavLink
                  active={activeTab === 'query'}
                  onClick={() => setActiveTab('query')}
                >
                  <CIcon icon={cilCode} className="me-2" />
                  Consultas SQL
                </CNavLink>
              </CNavItem>
            </CNav>

            <CTabContent>
              <CTabPane visible={activeTab === 'tables'}>
                {selectedTable ? (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5>Datos de: {selectedTable}</h5>
                      <CButton color="secondary" onClick={() => setSelectedTable('')}>
                        Volver a Tablas
                      </CButton>
                    </div>
                    {loading ? <p>Cargando...</p> : renderTableData()}
                  </div>
                ) : (
                  <div>
                    {loading ? (
                      <p>Cargando tablas...</p>
                    ) : (
                      tables.map(table => (
                        <CCard key={table.name} className="mb-3">
                          <CCardHeader className="d-flex justify-content-between align-items-center">
                            <h6 className="mb-0">{table.name}</h6>
                            <div>
                              <CBadge color="info" className="me-2">{table.rows} filas</CBadge>
                              <CButton size="sm" color="primary" onClick={() => loadTableData(table.name)}>
                                Ver Datos
                              </CButton>
                            </div>
                          </CCardHeader>
                          <CCardBody>
                            <CTable size="sm">
                              <CTableHead>
                                <CTableRow>
                                  <CTableHeaderCell>Campo</CTableHeaderCell>
                                  <CTableHeaderCell>Tipo</CTableHeaderCell>
                                  <CTableHeaderCell>Nulo</CTableHeaderCell>
                                  <CTableHeaderCell>Clave</CTableHeaderCell>
                                </CTableRow>
                              </CTableHead>
                              <CTableBody>
                                {table.columns?.map((col, idx) => (
                                  <CTableRow key={idx}>
                                    <CTableDataCell>{col.Field}</CTableDataCell>
                                    <CTableDataCell>{col.Type}</CTableDataCell>
                                    <CTableDataCell>{col.Null}</CTableDataCell>
                                    <CTableDataCell>{col.Key}</CTableDataCell>
                                  </CTableRow>
                                ))}
                              </CTableBody>
                            </CTable>
                          </CCardBody>
                        </CCard>
                      ))
                    )}
                  </div>
                )}
              </CTabPane>

              <CTabPane visible={activeTab === 'query'}>
                <CForm>
                  <div className="mb-3">
                    <CFormTextarea
                      rows={6}
                      placeholder="Escribe tu consulta SQL aquí..."
                      value={sqlQuery}
                      onChange={(e) => setSqlQuery(e.target.value)}
                    />
                  </div>
                  <CButton
                    color="primary"
                    onClick={executeQuery}
                    disabled={loading}
                  >
                    {loading ? 'Ejecutando...' : 'Ejecutar Consulta'}
                  </CButton>
                </CForm>

                {queryResult && (
                  <div className="mt-4">
                    <h6>Resultado:</h6>
                    {renderQueryResult()}
                  </div>
                )}
              </CTabPane>
            </CTabContent>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default DatabaseAdmin