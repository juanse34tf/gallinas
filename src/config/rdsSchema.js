// Esquema completo de RDS gallinas
export const RDS_SCHEMA = {
  // Tabla ESTADO
  estado: {
    id_estado: 'INT PRIMARY KEY',
    descripcion: 'VARCHAR(100)',
    valores: [
      { id: 1, descripcion: 'ACTIVO' },
      { id: 2, descripcion: 'INACTIVO' },
      { id: 3, descripcion: 'FINALIZADO' }
    ]
  },

  // Tabla TIPO_USUARIO
  tipo_usuario: {
    id_tipo_usuario: 'INT PRIMARY KEY',
    descripcion: 'VARCHAR(100)',
    nivel_acceso: 'INT',
    valores: [
      { id: 1, descripcion: 'ADMINISTRADOR', nivel_acceso: 3 },
      { id: 2, descripcion: 'TRABAJADOR', nivel_acceso: 1 }
    ]
  },

  // Tabla USUARIO
  usuario: {
    id_usuario: 'INT PRIMARY KEY',
    nombre: 'VARCHAR(100)',
    email: 'VARCHAR(255)',
    fecha_creo: 'DATE',
    id_estado: 'INT NOT NULL (FK)',
    id_tipo_usuario: 'INT NOT NULL (FK)',
    // Campos adicionales necesarios para Cognito
    empresa: 'VARCHAR(100)', // custom:empresa
    telefono: 'VARCHAR(20)', // phone_number
    direccion: 'VARCHAR(255)', // custom:direccion
    ciudad: 'VARCHAR(100)', // custom:ciudad
    cognito_sub: 'VARCHAR(255)', // sub de Cognito
    fecha_ultimo_login: 'DATETIME'
  },

  // Tabla LOTE
  lote: {
    id_lote: 'INT PRIMARY KEY',
    id_estado: 'INT (FK)',
    fecha_inicio: 'DATE',
    fecha_fin: 'DATE',
    cantidad: 'INT',
    fecha_creo: 'DATE'
  },

  // Tabla LOTE_USUARIO
  lote_usuario: {
    id_lote_usuario: 'INT PRIMARY KEY',
    id_lote: 'INT NOT NULL (FK)',
    id_usuario: 'INT NOT NULL (FK)'
  },

  // Tabla TIPO_HUEVO
  tipo_huevo: {
    id_tipo_huevo: 'INT PRIMARY KEY',
    descripcion: 'VARCHAR(100)',
    valores: [
      { id: 1, descripcion: 'EXTRA_GRANDE' },
      { id: 2, descripcion: 'GRANDE' },
      { id: 3, descripcion: 'MEDIANO' },
      { id: 4, descripcion: 'PEQUEÑO' }
    ]
  },

  // Tabla CONTEO_HUEVO
  conteo_huevo: {
    id_conteo_huevo: 'INT PRIMARY KEY',
    id_lote: 'INT (FK)',
    fecha_conteo: 'DATE',
    cantidad_danados: 'INT',
    fecha_creo: 'DATE',
    cantidad_buenos: 'INT'
  },

  // Tabla TIPO_CONTEO_HUEVO
  tipo_conteo_huevo: {
    id_tipo_conteo_huevo: 'INT PRIMARY KEY',
    id_tipo_huevo: 'INT NOT NULL (FK)',
    id_conteo_huevo: 'INT NOT NULL (FK)',
    cantidad: 'INT'
  },

  // Tabla ALIMENTO
  alimento: {
    id_alimento: 'INT PRIMARY KEY',
    id_lote: 'INT NOT NULL (FK)',
    id_estado: 'INT NOT NULL (FK)',
    kilos: 'INT',
    fecha_creo: 'DATE',
    fecha_inicio: 'DATE',
    fecha_fin: 'DATE',
    codigo_alimento: 'VARCHAR(100)'
  },

  // Tabla GASTOS
  gastos: {
    id_gastos: 'INT PRIMARY KEY',
    id_usuario: 'INT NOT NULL (FK)',
    fecha_gasto: 'DATE',
    fecha_creo: 'DATE',
    valor: 'INT'
  },

  // Tabla DETALLES_GASTO
  detalles_gasto: {
    id_detalles_gasto: 'INT PRIMARY KEY',
    descripcion: 'VARCHAR(100)',
    id_estado: 'INT NOT NULL (FK)',
    id_gasto: 'INT NOT NULL (FK)'
  },

  // Tabla VENTAS
  ventas: {
    id_ventas: 'INT PRIMARY KEY',
    id_usuario: 'INT NOT NULL (FK)',
    fecha_venta: 'DATE',
    cantidad: 'INT',
    valor: 'INT',
    total: 'INT',
    detalles: 'VARCHAR(100)'
  }
};

// Mapeo de roles Cognito a tipo_usuario
export const MAPEO_ROLES = {
  'administrador': 1,
  'admin': 1,
  'trabajador': 2,
  'usuario': 2,
  'operario': 2,
  'default': 2
};

// Campos que necesitan agregarse a la tabla usuario en RDS
export const CAMPOS_ADICIONALES_USUARIO = `
  ALTER TABLE usuario 
  ADD COLUMN IF NOT EXISTS empresa VARCHAR(100),
  ADD COLUMN IF NOT EXISTS telefono VARCHAR(20),
  ADD COLUMN IF NOT EXISTS direccion VARCHAR(255),
  ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cognito_sub VARCHAR(255) UNIQUE,
  ADD COLUMN IF NOT EXISTS fecha_ultimo_login DATETIME;
`;