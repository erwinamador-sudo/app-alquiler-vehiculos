import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlquilerDbService } from '../../servicios/alquiler-db.service';
import { Vehiculo } from '../../modelos/alquiler.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html'
})
export class RegistroComponent implements OnInit {
  private db = inject(AlquilerDbService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  vehiculos: Vehiculo[] = [];
  vehiculoIdSeleccionado = 0;
  cliente = '';
  dias = 1;
  unidades = 1;
  errorMsg = '';
  guardando = false;

  get vehiculoSeleccionado(): Vehiculo | undefined {
    return this.vehiculos.find((v) => Number(v.id) === Number(this.vehiculoIdSeleccionado));
  }

  get totalCalculado(): number {
    const precio = Number(this.vehiculoSeleccionado?.precioDia ?? 0);
    const d = Math.max(1, Number(this.dias) || 1);
    const u = Math.max(1, Number(this.unidades) || 1);
    return precio * d * u;
  }

  async ngOnInit(): Promise<void> {
    this.vehiculos = await this.db.listarVehiculos();

    const paramId = Number(this.route.snapshot.queryParamMap.get('vehiculoId') ?? 0);
    const conStock = this.vehiculos.find(
      (v) => Number(v.id) === paramId && Number(v.unidadesDisponibles) > 0
    );
    const primeroDisponible = this.vehiculos.find((v) => Number(v.unidadesDisponibles) > 0);

    this.vehiculoIdSeleccionado = Number(conStock?.id ?? primeroDisponible?.id ?? 0);
    this.cdr.detectChanges();
  }

  async guardar(): Promise<void> {
    this.errorMsg = '';
    const nombreCliente = this.cliente.trim();
    const vehiculo = this.vehiculoSeleccionado;
    const cantDias = Math.max(1, Number(this.dias) || 1);
    const cantUnidades = Math.max(1, Number(this.unidades) || 1);

    if (!nombreCliente) {
      this.errorMsg = 'Ingresa el nombre del cliente.';
      return;
    }
    if (!vehiculo) {
      this.errorMsg = 'Selecciona un vehículo válido.';
      return;
    }
    if (cantUnidades > Number(vehiculo.unidadesDisponibles)) {
      this.errorMsg = `Solo hay ${vehiculo.unidadesDisponibles} unidad(es) disponible(s).`;
      return;
    }

    this.guardando = true;
    try {
      const nuevoId = await this.db.registrarAlquiler({
        cliente: nombreCliente,
        vehiculoId: Number(vehiculo.id),
        vehiculoNombre: `${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.placa})`,
        precioDia: Number(vehiculo.precioDia),
        dias: cantDias,
        unidades: cantUnidades,
        total: Number(vehiculo.precioDia) * cantDias * cantUnidades,
        estado: 'ACTIVO',
        fechaRegistro: new Date().toISOString()
      } as any);

      await this.db.actualizarVehiculo({
        ...vehiculo,
        unidadesDisponibles: Number(vehiculo.unidadesDisponibles) - cantUnidades
      });

      await this.router.navigate(['/alquileres', nuevoId]);
    } catch {
      this.errorMsg = 'No se pudo registrar el alquiler.';
      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}