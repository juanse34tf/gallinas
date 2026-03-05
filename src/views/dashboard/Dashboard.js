import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilLayers,
  cilSpeedometer,
  cilBasket,
  cilDollar,
  cilUser,
} from '@coreui/icons'

const Dashboard = () => {
  const navigate = useNavigate()

  const modules = [
    {
      title: 'Lotes de Gallinas',
      description: 'Gestión y control de lotes',
      color: 'primary',
      icon: cilLayers,
      route: '/lotes-manager'
    },
    {
      title: 'Producción Diaria',
      description: 'Registro de producción de huevos',
      color: 'success',
      icon: cilSpeedometer,
      route: '/produccion'
    },
    {
      title: 'Alimentación',
      description: 'Control de alimentación',
      color: 'info',
      icon: cilBasket,
      route: '/alimentacion'
    },
    {
      title: 'Registro de Ventas',
      description: 'Gestión de ventas',
      color: 'warning',
      icon: cilDollar,
      route: '/ventas'
    },
    {
      title: 'Control de Gastos',
      description: 'Registro de gastos',
      color: 'danger',
      icon: cilDollar,
      route: '/gastos'
    },
    {
      title: 'Administración',
      description: 'Gestión de usuarios',
      color: 'secondary',
      icon: cilUser,
      route: '/admin'
    }
  ]

  const handleCardClick = (route) => {
    if (route !== '#') {
      navigate(route)
    }
  }

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <h2>Panel Principal</h2>
          <p className="text-body-secondary">Selecciona un módulo para comenzar</p>
        </CCol>
      </CRow>
      
      <CRow>
        {modules.map((module, index) => (
          <CCol xs={12} sm={6} lg={4} xl={3} key={index} className="mb-4">
            <CCard 
              className={`h-100 border-${module.color} shadow-sm`}
              style={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                minHeight: '160px'
              }}
              onClick={() => handleCardClick(module.route)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)'
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = ''
              }}
            >
              <CCardHeader className={`bg-${module.color} text-white text-center py-3`}>
                <CIcon icon={module.icon} size="lg" className="mb-2" />
                <h6 className="mb-0 fw-bold">{module.title}</h6>
              </CCardHeader>
              <CCardBody className="text-center py-3">
                <small className="text-body-secondary">{module.description}</small>
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    </>
  )
}

export default Dashboard
