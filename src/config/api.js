// Configuración del API Gateway
export const API_CONFIG = {
  // Usando el mismo endpoint existente con ruta /gestion
  GESTION_ENDPOINT: 'https://0rz06puwji.execute-api.us-east-1.amazonaws.com/prod/gestion',
  ADMIN_ENDPOINT: 'https://0rz06puwji.execute-api.us-east-1.amazonaws.com/prod',
  ADMIN_API_URL: 'https://0rz06puwji.execute-api.us-east-1.amazonaws.com/prod',
  COGNITO_API_URL: 'https://0rz06puwji.execute-api.us-east-1.amazonaws.com/prod'
}

// Función para obtener headers comunes
export const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*'
})

export default API_CONFIG