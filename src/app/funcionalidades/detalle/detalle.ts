import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AlquilerDbService } from '../../servicios/alquiler-db.service';
import { Alquiler, EstadoAlquiler } from '../../modelos/alquiler.model';

@Component({
  selector: 'app-detalle',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe, NgClass],
  templateUrl: './detalle.html'
})
export class DetalleComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private db = inject(AlquilerDbService);

  alquiler: Alquiler | null = null;
  cargando = true;
  noEncontrado = false;
  procesando = false;
  mensajeEstado: string | null = null;

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      const id = Number(params.get('id'));
      await this.cargarAlquiler(id);
    });
  }

  private async cargarAlquiler(id: number): Promise<void> {
    this.cargando = true;
    this.noEncontrado = false;
    this.mensajeEstado = null;

    if (!id || Number.isNaN(id)) {
      this.noEncontrado = true;
      this.cargando = false;
      return;
    }

    const encontrado = await this.db.obtenerAlquilerPorId(id);
    if (!encontrado) {
      this.noEncontrado = true;
    } else {
      this.alquiler = encontrado;
    }
    this.cargando = false;
  }

  async cambiarEstado(nuevoEstado: Extract<EstadoAlquiler, 'DEVUELTO' | 'CANCELADO'>): Promise<void> {
    if (!this.alquiler || this.alquiler.estado !== 'ACTIVO' || this.procesando) return;

    this.procesando = true;
    try {
      const actualizado: Alquiler = {
        ...this.alquiler,
        estado: nuevoEstado
      };
      await this.db.actualizarAlquiler(actualizado);

      const vehiculo = await this.db.obtenerVehiculoPorId(this.alquiler.vehiculoId);
      if (vehiculo) {
        const recuperadas = Math.min(
          vehiculo.unidadesTotales,
          vehiculo.unidadesDisponibles + this.alquiler.dias
        );
        await this.db.actualizarVehiculo({
          ...vehiculo,
          unidadesDisponibles: recuperadas
        });
      }

      this.alquiler = actualizado;
      this.mensajeEstado =
        nuevoEstado === 'DEVUELTO'
          ? 'Devolución registrada. Las unidades volvieron a estar disponibles.'
          : 'Alquiler cancelado. Las unidades volvieron a estar disponibles.';
    } finally {
      this.procesando = false;
    }
  }

  claseEstado(estado: EstadoAlquiler): string {
    switch (estado) {
      case 'ACTIVO':
        return 'bg-primary';
      case 'DEVUELTO':
        return 'bg-success';
      case 'CANCELADO':
        return 'bg-danger';
    }
  }
}