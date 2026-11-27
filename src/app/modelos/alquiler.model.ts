export type CategoriaVehiculo = 'SUV' | 'Sedán' | 'Camioneta' | 'Compacto';
export type EstadoAlquiler = 'ACTIVO' | 'DEVUELTO' | 'CANCELADO';

export interface Vehiculo {
  id: number;
  marca: string;
  modelo: string;
  placa: string;
  categoria: CategoriaVehiculo;
  precioDia: number;
  unidadesTotales: number;
  unidadesDisponibles: number;
}

export interface Alquiler {
  id: number;
  cliente: string;
  vehiculoId: number;
  vehiculoDescripcion: string;
  fechaRegistro: string;
  dias: number;
  precioDia: number;
  total: number;
  estado: EstadoAlquiler;
}