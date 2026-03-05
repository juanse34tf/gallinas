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
  CBadge,
  CAlert
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilUserPlus, cilPencil, cilTrash } from '@coreui/icons'
import adminService from '../../services/adminService'
import { fetchUserAttributes } from 'aws-amplify/auth'

const Admin = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [alert, setAlert] = useState(null)
  const [empresa, setEmpresa] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    groups: ['lote']
  })

  const availableGroups = ['lote', 'produccion']

  useEffect(() => {
    handleFetchUserAttributes()
    loadUsers()
  }, [])

  async function handleFetchUserAttributes() {
    try {
      const userAttributes = await fetchUserAttributes()
      setEmpresa(userAttributes['custom:empresa'] || 'Gallinas')
    } catch (error) {
      console.log(error)
      setEmpresa('Gallinas')
    }
  }

  const loadUsers = async () => {
    try {
      setLoading(true)
      const usersData = await adminService.listUsers()
      setUsers(usersData)
    } catch (error) {
      console.error('Error loading users:', error)
      showAlert('Error cargando usuarios: ' + error.message, 'danger')
    } finally {
      setLoading(false)
    }
  }

  const showAlert = (message, color = 'info') => {
    setAlert({ message, color })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreateUser = () => {
    setEditingUser(null)
    setFormData({
      email: '',
      name: '',
      phone: '',
      groups: ['lote']
    })
    setShowModal(true)
  }

  const handleEditUser = (user) => {
    setEditingUser(user)
    setFormData({
      email: user.email,
      name: user.name,
      phone: user.phone,
      groups: user.groups || ['lote']
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingUser) {
        await adminService.updateUserGroups(editingUser.username, formData.groups)
        showAlert('Usuario actualizado exitosamente', 'success')
      } else {
        const response = await adminService.createUser(formData)
        if (response.tempPassword) {
          showAlert(`Usuario creado exitosamente. Contraseña temporal: ${response.tempPassword}. Comparte esta contraseña con el usuario.`, 'success')
        } else {
          showAlert('Usuario creado exitosamente', 'success')
        }
      }
      setShowModal(false)
      loadUsers()
    } catch (error) {
      console.error('Error saving user:', error)
      showAlert('Error al guardar usuario: ' + error.message, 'danger')
    }
  }

  const handleDeleteUser = async (user) => {
    if (window.confirm(`¿Estás seguro de eliminar al usuario ${user.email}?`)) {
      try {
        await adminService.deleteUser(user.username)
        showAlert('Usuario eliminado exitosamente', 'success')
        loadUsers()
      } catch (error) {
        console.error('Error deleting user:', error)
        showAlert('Error al eliminar usuario: ' + error.message, 'danger')
      }
    }
  }



  const handleGroupChange = (groupName, checked) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        groups: [...prev.groups, groupName]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        groups: prev.groups.filter(g => g !== groupName)
      }))
    }
  }

  const getStatusBadge = (status) => {
    const colors = {
      'CONFIRMED': 'success',
      'UNCONFIRMED': 'warning',
      'FORCE_CHANGE_PASSWORD': 'info'
    }
    return <CBadge color={colors[status] || 'secondary'}>{status}</CBadge>
  }

  const getGroupsBadges = (groups) => {
    if (!groups || !Array.isArray(groups)) {
      return <CBadge color="secondary">Sin grupos</CBadge>
    }
    return groups.map(group => (
      <CBadge key={group} color="primary" className="me-1">{group}</CBadge>
    ))
  }

  return (
    <>
      <CRow>
        <CCol>
          <CCard>
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Administración de Usuarios</h4>
              <CButton color="primary" onClick={handleCreateUser}>
                <CIcon icon={cilUserPlus} className="me-2" />
                Crear Usuario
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
                    <CTableHeaderCell>Email</CTableHeaderCell>
                    <CTableHeaderCell>Nombre</CTableHeaderCell>
                    <CTableHeaderCell>Empresa</CTableHeaderCell>
                    <CTableHeaderCell>Rol</CTableHeaderCell>
                    <CTableHeaderCell>Estado</CTableHeaderCell>
                    <CTableHeaderCell>Grupos</CTableHeaderCell>
                    <CTableHeaderCell>Acciones</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {loading ? (
                    <CTableRow>
                      <CTableDataCell colSpan="7" className="text-center">
                        Cargando usuarios...
                      </CTableDataCell>
                    </CTableRow>
                  ) : users.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan="7" className="text-center">
                        No hay usuarios registrados
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    users.map((user, index) => (
                      <CTableRow key={index}>
                        <CTableDataCell>{user.email}</CTableDataCell>
                        <CTableDataCell>{user.name}</CTableDataCell>
                        <CTableDataCell>{user.empresa}</CTableDataCell>
                        <CTableDataCell>{user.rol}</CTableDataCell>
                        <CTableDataCell>{getStatusBadge(user.status)}</CTableDataCell>
                        <CTableDataCell>{getGroupsBadges(user.groups || [])}</CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="info"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            className="me-2"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          {user.rol !== 'admin' && (
                            <CButton
                              color="danger"
                              size="sm"
                              onClick={() => handleDeleteUser(user)}
                            >
                              <CIcon icon={cilTrash} />
                            </CButton>
                          )}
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
            {editingUser ? 'Editar Usuario' : 'Crear Usuario'}
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Email</CFormLabel>
                  <CFormInput
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                    disabled={editingUser}
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Nombre</CFormLabel>
                  <CFormInput
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
              </CCol>
            </CRow>
            
            <div className="mb-3">
              <CFormLabel>Información automática:</CFormLabel>
              <div className="text-muted small">
                • Empresa: Se asigna automáticamente según tu empresa<br/>
                • Rol: Los usuarios creados tendrán rol "user"<br/>
                • Contraseña: {empresa}{new Date().getFullYear()}* (debe cambiarla en el primer login)<br/>
                • Grupo por defecto: "lote"
              </div>
            </div>
            
            <CRow>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Teléfono</CFormLabel>
                  <CFormInput
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+57"
                    required
                  />
                </div>
              </CCol>
              <CCol md={6}>
                <div className="mb-3">
                  <CFormLabel>Grupos de Acceso</CFormLabel>
                  <div>
                    {availableGroups.map(group => (
                      <div key={group} className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={group}
                          checked={formData.groups.includes(group)}
                          onChange={(e) => handleGroupChange(group, e.target.checked)}
                        />
                        <label className="form-check-label" htmlFor={group}>
                          {group.charAt(0).toUpperCase() + group.slice(1)}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit">
              {editingUser ? 'Actualizar' : 'Crear'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default Admin