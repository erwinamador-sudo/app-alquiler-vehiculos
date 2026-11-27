import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, CurrencyPipe, TitleCasePipe } from '@angular/common';
import { Vehiculo } from '../../modelos/alquiler.model';

@Component({
  selector: 'app-tarjeta-vehiculo',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, TitleCasePipe],
  templateUrl: './tarjeta-vehiculo.html'
})
export class TarjetaVehiculoComponent {
  @Input({ required: true }) vehiculo!: Vehiculo;
  @Output() alquilar = new EventEmitter<Vehiculo>();

  emitirAlquiler(): void {
    this.alquilar.emit(this.vehiculo);
  }
}