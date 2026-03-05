import React, { Component, Suspense, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import './scss/style.scss'
import { CContainer, CRow, CCol, CCard, CCardBody, CForm, CFormInput, CButton, CAlert } from '@coreui/react'

const AppContent = () => {
  return (
    <main>
      <HashRouter>
        <Suspense fallback={loading}>
          <Routes>
            <Route path="*" name="Home" element={<DefaultLayout />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </main>
  );
};

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username === 'admin' && password === '12345') {
      onLogin()
    } else {
      setError('Usuario o contraseña incorrectos')
    }
  }

  return (
    <div className="bg-light min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={6} lg={4}>
            <CCard className="p-4">
              <CCardBody>
                <h1 className="text-center mb-4">Iniciar Sesión</h1>
                {error && <CAlert color="danger">{error}</CAlert>}
                <CForm onSubmit={handleSubmit}>
                  <CFormInput
                    type="text"
                    placeholder="Usuario"
                    className="mb-3"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                  <CFormInput
                    type="password"
                    placeholder="Contraseña"
                    className="mb-4"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <CButton color="primary" className="w-100" type="submit">
                    Ingresar
                  </CButton>
                </CForm>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}


const loading = (
  <div className="pt-3 text-center">
    <div className="spinner-border" role="status">
      <span className="visually-hidden">Cargando...</span>
    </div>
    <p>Cargando aplicación...</p>
  </div>
)

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

class App extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isAuthenticated: false
    }
  }

  handleLogin = () => {
    this.setState({ isAuthenticated: true })
  }

  render() {
    return this.state.isAuthenticated ? <AppContent /> : <Login onLogin={this.handleLogin} />
  }
}

export default App
