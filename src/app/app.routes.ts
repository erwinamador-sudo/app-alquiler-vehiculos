import { Routes } from '@angular/router';
import { InicioComponent } from './funcionalidades/inicio/inicio';
import { ConsultaComponent } from './funcionalidades/consulta/consulta';
import { RegistroComponent } from './funcionalidades/registro/registro';
import { HistorialComponent } from './funcionalidades/historial/historial';
import { DetalleComponent } from './funcionalidades/detalle/detalle';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'vehiculos', component: ConsultaComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'historial', component: HistorialComponent },
  { path: 'alquileres/:id', component: DetalleComponent },
  { path: '**', redirectTo: '' }
];
