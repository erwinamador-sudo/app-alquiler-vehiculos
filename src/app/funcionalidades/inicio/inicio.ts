import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlquilerDbService } from '../../servicios/alquiler-db.service';
import { Alquiler, Vehiculo } from '../../modelos/alquiler.model';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inicio.html'
})
export class InicioComponent implements OnInit {
  private db = inject(AlquilerDbService);
  private cdr = inject(ChangeDetectorRef);

  totalUnidadesDisponibles = 0;
  alquileresActivos = 0;
  ingresosAcumulados = 0;

  async ngOnInit(): Promise<void> {
    const [vehiculos, alquileres]: [Vehiculo[], Alquiler[]] = await Promise.all([
      this.db.listarVehiculos(),
      this.db.listarAlquileres()
    ]);

    this.totalUnidadesDisponibles = vehiculos.reduce(
      (acc, v) => acc + Number(v.unidadesDisponibles ?? 0),
      0
    );

    this.alquileresActivos = alquileres.filter((a) => a.estado === 'ACTIVO').length;

    this.ingresosAcumulados = alquileres
      .filter((a) => a.estado === 'ACTIVO' || a.estado === 'DEVUELTO')
      .reduce((acc, a) => acc + Number(a.total ?? 0), 0);

    this.cdr.detectChanges();
  }
}