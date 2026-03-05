import React from 'react'
import CIcon from '@coreui/icons-react'
import { 
  cilHome, 
  cilAnimal, 
  cilLayers, 
  cilUser, 
  cilStorage,
  cilDollar,
  cilBasket,
  cilSpeedometer
} from '@coreui/icons'
import { CNavItem, CNavGroup } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
  },
  {
    component: CNavGroup,
    name: 'Gestión',
    icon: <CIcon icon={cilLayers} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Lotes de Gallinas',
        to: '/lotes-manager',
      },
      {
        component: CNavItem,
        name: 'Producción Diaria',
        to: '/produccion',
      },
      {
        component: CNavItem,
        name: 'Alimentación',
        to: '/alimentacion',
      },
    ],
  },
  {
    component: CNavGroup,
    name: 'Ventas y Finanzas',
    icon: <CIcon icon={cilDollar} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Registro de Ventas',
        to: '/ventas',
      },
      {
        component: CNavItem,
        name: 'Control de Gastos',
        to: '/gastos',
      },
    ],
  },

  {
    component: CNavGroup,
    name: 'Administración',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Usuarios',
        to: '/admin',
      },

    ],
  },
]

export default _nav
