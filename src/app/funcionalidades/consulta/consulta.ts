import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlquilerDbService } from '../../servicios/alquiler-db.service';
import { Vehiculo } from '../../modelos/alquiler.model';
import { TarjetaVehiculoComponent } from '../../compartidos/tarjeta-vehiculo/tarjeta-vehiculo';

@Component({
  selector: 'app-consulta',
  standalone: true,
  imports: [FormsModule, TarjetaVehiculoComponent],
  templateUrl: './consulta.html'
})
export class ConsultaComponent implements OnInit {
  private db = inject(AlquilerDbService);
  private router = inject(Router);

  vehiculos: Vehiculo[] = [];
  textoBusqueda = '';
  categoriaSeleccionada = 'TODAS';
  soloDisponibles = false;

  async ngOnInit(): Promise<void> {
    this.vehiculos = await this.db.listarVehiculos();
  }

  get vehiculosFiltrados(): Vehiculo[] {
    const q = this.textoBusqueda.trim().toLowerCase();
    return this.vehiculos.filter((v) => {
      const coincideTexto =
        !q ||
        v.marca.toLowerCase().includes(q) ||
        v.modelo.toLowerCase().includes(q) ||
        v.placa.toLowerCase().includes(q);

      const coincideCategoria =
        this.categoriaSeleccionada === 'TODAS' || v.categoria === this.categoriaSeleccionada;

      const coincideDisponibilidad = !this.soloDisponibles || v.unidadesDisponibles > 0;

      return coincideTexto && coincideCategoria && coincideDisponibilidad;
    });
  }

  irARegistroConVehiculo(vehiculo: Vehiculo): void {
    this.router.navigate(['/registro'], { queryParams: { vehiculoId: vehiculo.id } });
  }
}