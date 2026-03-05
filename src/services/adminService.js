import { fetchAuthSession } from 'aws-amplify/auth';
import { API_CONFIG } from '../config/api';

const API_BASE_URL = API_CONFIG.ADMIN_API_URL;
const COGNITO_API_URL = API_CONFIG.COGNITO_API_URL;

class AdminService {
  async getAuthHeaders() {
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };
    } catch (error) {
      console.error('Error getting auth headers:', error);
      return {
        'Content-Type': 'application/json'
      };
    }
  }

  async listUsers() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${COGNITO_API_URL}/cognito/users`, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.users || [];
    } catch (error) {
      console.error('Error listing users:', error);
      throw error;
    }
  }

  async createUser(userData) {
    try {
      const headers = await this.getAuthHeaders();
      
      // Obtener empresa del usuario logueado
      let empresa = userData.empresa;
      if (!empresa) {
        try {
          const userAttributes = await import('aws-amplify/auth').then(m => m.fetchUserAttributes());
          empresa = userAttributes['custom:empresa'] || 'Gallinas';
        } catch (error) {
          empresa = 'Gallinas';
        }
      }
      
      const userDataWithEmpresa = {
        ...userData,
        empresa: empresa
      };
      
      // Crear en ambos sistemas en paralelo
      const [rdsResult, cognitoResult] = await Promise.allSettled([
        // Crear en RDS
        fetch(`${API_BASE_URL}/users`, {
          method: 'POST',
          headers,
          body: JSON.stringify(userDataWithEmpresa)
        }),
        // Crear en Cognito
        fetch(`${COGNITO_API_URL}/cognito/users`, {
          method: 'POST',
          headers,
          body: JSON.stringify(userDataWithEmpresa)
        })
      ]);

      let rdsSuccess = false;
      let cognitoSuccess = false;
      let result = {};

      let rdsError = null;
      let cognitoError = null;

      // Procesar resultado de RDS
      if (rdsResult.status === 'fulfilled' && rdsResult.value.ok) {
        const rdsData = await rdsResult.value.json();
        rdsSuccess = true;
        result.rds = rdsData;
      } else if (rdsResult.status === 'fulfilled') {
        try {
          const errorData = await rdsResult.value.json();
          rdsError = errorData.error || `Error RDS: ${rdsResult.value.status}`;
        } catch {
          rdsError = `Error RDS: ${rdsResult.value.status}`;
        }
      } else {
        rdsError = rdsResult.reason?.message || 'Error de conexión RDS';
      }

      // Procesar resultado de Cognito
      if (cognitoResult.status === 'fulfilled' && cognitoResult.value.ok) {
        const cognitoData = await cognitoResult.value.json();
        cognitoSuccess = true;
        result.cognito = cognitoData;
      } else if (cognitoResult.status === 'fulfilled') {
        try {
          const errorData = await cognitoResult.value.json();
          cognitoError = errorData.error || `Error Cognito: ${cognitoResult.value.status}`;
        } catch {
          cognitoError = `Error Cognito: ${cognitoResult.value.status}`;
        }
      } else {
        cognitoError = cognitoResult.reason?.message || 'Error de conexión Cognito';
      }

      // Determinar el resultado final
      if (rdsSuccess && cognitoSuccess) {
        return {
          message: 'Usuario creado exitosamente en RDS y Cognito',
          ...result
        };
      } else if (rdsSuccess) {
        return {
          message: 'Usuario creado en RDS (Cognito falló)',
          ...result
        };
      } else if (cognitoSuccess) {
        return {
          message: 'Usuario creado en Cognito (RDS falló)',
          ...result
        };
      } else {
        const errorMsg = [rdsError, cognitoError].filter(Boolean).join(' | ');
        throw new Error(errorMsg || 'Error creando usuario en ambos sistemas');
      }

    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }



  async updateUserGroups(username, groups) {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(username)}/groups`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ groups })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating user groups:', error);
      throw error;
    }
  }

  async deleteUser(username) {
    try {
      const headers = await this.getAuthHeaders();
      
      // Eliminar de ambos sistemas en paralelo
      const [rdsResult, cognitoResult] = await Promise.allSettled([
        // Eliminar de RDS
        fetch(`${API_BASE_URL}/users/${encodeURIComponent(username)}`, {
          method: 'DELETE',
          headers
        }),
        // Eliminar de Cognito
        fetch(`${COGNITO_API_URL}/cognito/users/${encodeURIComponent(username)}`, {
          method: 'DELETE',
          headers
        })
      ]);

      let rdsSuccess = rdsResult.status === 'fulfilled' && rdsResult.value.ok;
      let cognitoSuccess = cognitoResult.status === 'fulfilled' && cognitoResult.value.ok;

      if (rdsSuccess && cognitoSuccess) {
        return { message: 'Usuario eliminado de RDS y Cognito' };
      } else if (rdsSuccess) {
        return { message: 'Usuario eliminado de RDS (Cognito falló)' };
      } else if (cognitoSuccess) {
        return { message: 'Usuario eliminado de Cognito (RDS falló)' };
      } else {
        throw new Error('Error eliminando usuario de ambos sistemas');
      }

    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
  async sincronizarUsuario(datosUsuario) {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/sincronizar-usuario`, {
        method: 'POST',
        headers,
        body: JSON.stringify(datosUsuario)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sincronizando usuario:', error);
      throw error;
    }
  }

  async sincronizarConCognito() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/sincronizar-cognito`, {
        method: 'POST',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sincronizando con Cognito:', error);
      throw error;
    }
  }
}

export default new AdminService();