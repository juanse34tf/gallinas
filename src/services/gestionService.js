import { API_CONFIG, getHeaders } from '../config/api'

const API_BASE_URL = API_CONFIG.GESTION_ENDPOINT;

class GestionService {
  async ejecutarAccion(modulo, accion, datos = {}) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          modulo,
          accion,
          ...datos
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Error en la operación');
      }
      
      return result.data;
    } catch (error) {
      console.error(`Error en ${modulo}.${accion}:`, error);
      throw error;
    }
  }

  // LOTES
  async listarLotes() {
    return this.ejecutarAccion('lotes', 'listar');
  }

  async crearLote(lote) {
    return this.ejecutarAccion('lotes', 'crear', lote);
  }

  async actualizarLote(lote) {
    return this.ejecutarAccion('lotes', 'actualizar', lote);
  }

  async eliminarLote(id_lote) {
    return this.ejecutarAccion('lotes', 'eliminar', { id_lote });
  }

  // PRODUCCIÓN
  async listarProduccion() {
    return this.ejecutarAccion('produccion', 'listar');
  }

  async crearProduccion(produccion) {
    return this.ejecutarAccion('produccion', 'crear', produccion);
  }

  async actualizarProduccion(produccion) {
    return this.ejecutarAccion('produccion', 'actualizar', produccion);
  }

  async eliminarProduccion(id_produccion) {
    return this.ejecutarAccion('produccion', 'eliminar', { id_produccion });
  }

  // ALIMENTACIÓN
  async listarAlimentacion() {
    return this.ejecutarAccion('alimentacion', 'listar');
  }

  async crearAlimentacion(alimentacion) {
    return this.ejecutarAccion('alimentacion', 'crear', alimentacion);
  }

  async actualizarAlimentacion(alimentacion) {
    return this.ejecutarAccion('alimentacion', 'actualizar', alimentacion);
  }

  async eliminarAlimentacion(id_alimento) {
    return this.ejecutarAccion('alimentacion', 'eliminar', { id_alimento });
  }

  // VENTAS
  async listarVentas() {
    return this.ejecutarAccion('ventas', 'listar');
  }

  async crearVenta(venta) {
    return this.ejecutarAccion('ventas', 'crear', venta);
  }

  async actualizarVenta(venta) {
    return this.ejecutarAccion('ventas', 'actualizar', venta);
  }

  async eliminarVenta(id_venta) {
    return this.ejecutarAccion('ventas', 'eliminar', { id_venta });
  }

  // GASTOS
  async listarGastos() {
    return this.ejecutarAccion('gastos', 'listar');
  }

  async crearGasto(gasto) {
    return this.ejecutarAccion('gastos', 'crear', gasto);
  }

  async actualizarGasto(gasto) {
    return this.ejecutarAccion('gastos', 'actualizar', gasto);
  }

  async actualizarGasto(gasto) {
    return this.ejecutarAccion('gastos', 'actualizar', gasto);
  }

  async eliminarGasto(id_gasto) {
    return this.ejecutarAccion('gastos', 'eliminar', { id_gasto });
  }

  async listarCategoriasGasto() {
    return this.ejecutarAccion('gastos', 'categorias');
  }

  // PRODUCCIÓN - métodos adicionales
  async listarProduccion() {
    return this.ejecutarAccion('produccion', 'listar');
  }

  async crearProduccion(produccion) {
    return this.ejecutarAccion('produccion', 'crear', produccion);
  }

  async actualizarProduccion(produccion) {
    return this.ejecutarAccion('produccion', 'actualizar', produccion);
  }

  async eliminarProduccion(id_produccion) {
    return this.ejecutarAccion('produccion', 'eliminar', { id_conteo_huevo: id_produccion });
  }

  // ALIMENTACIÓN - métodos adicionales
  async actualizarAlimentacion(alimentacion) {
    return this.ejecutarAccion('alimentacion', 'actualizar', alimentacion);
  }

  async eliminarAlimentacion(id_alimento) {
    return this.ejecutarAccion('alimentacion', 'eliminar', { id_alimento });
  }

  // CATÁLOGOS
  async obtenerLotesActivos() {
    return this.ejecutarAccion('produccion', 'lotes-activos');
  }

  async obtenerTiposHuevo() {
    return this.ejecutarAccion('produccion', 'tipos-huevo');
  }

  async obtenerTiposAlimento() {
    const tipos = [
      { codigo: 'PONEDORA', descripcion: 'Alimento Ponedora' },
      { codigo: 'LEVANTE', descripcion: 'Alimento Levante' },
      { codigo: 'INICIACION', descripcion: 'Alimento Iniciación' },
      { codigo: 'ENGORDE', descripcion: 'Alimento Engorde' }
    ];
    return tipos;
  }

  async inicializarTiposAlimento() {
    return this.ejecutarAccion('alimentacion', 'inicializar-tipos-alimento');
  }
}

export default new GestionService();