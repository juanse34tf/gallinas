import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

const Admin = React.lazy(() => import('./views/admin/Admin'))


// Nuevos módulos
const LotesManager = React.lazy(() => import('./views/lotes/LotesManager'))
const ProduccionDiaria = React.lazy(() => import('./views/produccion/ProduccionDiaria'))
const AlimentacionManager = React.lazy(() => import('./views/alimentacion/AlimentacionManager'))
const VentasManager = React.lazy(() => import('./views/ventas/VentasManager'))
const GastosManager = React.lazy(() => import('./views/gastos/GastosManager'))


const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },

  { path: '/admin', name: 'Consulta Admin', element: Admin },

  
  // Nuevas rutas de módulos
  { path: '/lotes-manager', name: 'Gestión de Lotes', element: LotesManager },
  { path: '/produccion', name: 'Producción Diaria', element: ProduccionDiaria },
  { path: '/alimentacion', name: 'Control de Alimentación', element: AlimentacionManager },
  { path: '/ventas', name: 'Registro de Ventas', element: VentasManager },
  { path: '/gastos', name: 'Registro de Gastos', element: GastosManager },

]

export default routes
