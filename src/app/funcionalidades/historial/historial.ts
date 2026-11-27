import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AlquilerDbService } from '../../servicios/alquiler-db.service';
import { Alquiler, EstadoAlquiler } from '../../modelos/alquiler.model';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CurrencyPipe, DatePipe, NgClass],
  templateUrl: './historial.html'
})
export class HistorialComponent implements OnInit {
  private db = inject(AlquilerDbService);

  alquileres: Alquiler[] = [];
  estadoFiltro: 'TODOS' | EstadoAlquiler = 'TODOS';
  busquedaCliente = '';

  async ngOnInit(): Promise<void> {
    this.alquileres = await this.db.listarAlquileres();
  }

  get alquileresFiltrados(): Alquiler[] {
    const q = this.busquedaCliente.trim().toLowerCase();
    return this.alquileres.filter((a) => {
      const coincideEstado = this.estadoFiltro === 'TODOS' || a.estado === this.estadoFiltro;
      const coincideCliente =
        !q ||
        a.cliente.toLowerCase().includes(q) ||
        a.vehiculoDescripcion.toLowerCase().includes(q);
      return coincideEstado && coincideCliente;
    });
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