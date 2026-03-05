import { useEffect } from 'react';
import { fetchUserAttributes } from 'aws-amplify/auth';
import adminService from '../services/adminService';
import { MAPEO_ROLES } from '../config/rdsSchema';

export const useUserSync = () => {
  useEffect(() => {
    const sincronizarUsuarioActual = async () => {
      try {
        const userAttributes = await fetchUserAttributes();
        
        const rol = userAttributes['custom:rol']?.toLowerCase() || 'usuario';
        const id_tipo_usuario = MAPEO_ROLES[rol] || MAPEO_ROLES.default;

        const datosUsuario = {
          email: userAttributes.email,
          nombre: userAttributes.name,
          empresa: userAttributes['custom:empresa'] || '',
          telefono: userAttributes.phone_number || '',
          direccion: userAttributes['custom:direccion'] || '',
          ciudad: userAttributes['custom:ciudad'] || '',
          cognito_sub: userAttributes.sub,
          fecha_ultimo_login: new Date().toISOString(),
          id_estado: 1, // ACTIVO
          id_tipo_usuario: id_tipo_usuario
        };

        await adminService.sincronizarUsuario(datosUsuario);
      } catch (error) {
        console.error('Error sincronizando usuario:', error);
      }
    };

    sincronizarUsuarioActual();
  }, []);
};