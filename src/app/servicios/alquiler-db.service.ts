import { Injectable } from '@angular/core';
import { Alquiler, Vehiculo } from '../modelos/alquiler.model';

@Injectable({ providedIn: 'root' })
export class AlquilerDbService {
  private readonly dbName = 'AlquilerVehiculosDB';
  private readonly version = 1;
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = this.abrirDb();
  }

  private abrirDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(this.dbName, this.version);

      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('vehiculos')) {
          db.createObjectStore('vehiculos', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('alquileres')) {
          db.createObjectStore('alquileres', { keyPath: 'id', autoIncrement: true });
        }
      };

      req.onsuccess = async () => {
        const db = req.result;
        await this.sembrarVehiculosSiVacio(db);
        resolve(db);
      };

      req.onerror = () => reject(req.error);
    });
  }

  private async sembrarVehiculosSiVacio(db: IDBDatabase): Promise<void> {
    const actuales = await this.getAll<Vehiculo>(db, 'vehiculos');
    if (actuales.length > 0) return;

    const iniciales: Omit<Vehiculo, 'id'>[] = [
      {
        marca: 'toyota',
        modelo: 'corolla cross',
        placa: '2451-LTP',
        categoria: 'SUV',
        precioDia: 320,
        unidadesTotales: 3,
        unidadesDisponibles: 3
      },
      {
        marca: 'nissan',
        modelo: 'sentra',
        placa: '1890-KTR',
        categoria: 'Sedán',
        precioDia: 210,
        unidadesTotales: 4,
        unidadesDisponibles: 4
      },
      {
        marca: 'toyota',
        modelo: 'hilux 4x4',
        placa: '3302-PBN',
        categoria: 'Camioneta',
        precioDia: 410,
        unidadesTotales: 2,
        unidadesDisponibles: 2
      },
      {
        marca: 'hyundai',
        modelo: 'grand i10',
        placa: '0944-MNC',
        categoria: 'Compacto',
        precioDia: 165,
        unidadesTotales: 5,
        unidadesDisponibles: 5
      }
    ];

    return new Promise((resolve, reject) => {
      const tx = db.transaction('vehiculos', 'readwrite');
      const store = tx.objectStore('vehiculos');
      for (const v of iniciales) {
        store.add(v);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  private getAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result as T[]);
      req.onerror = () => reject(req.error);
    });
  }

  async listarVehiculos(): Promise<Vehiculo[]> {
    const db = await this.dbPromise;
    return this.getAll<Vehiculo>(db, 'vehiculos');
  }

  async obtenerVehiculoPorId(id: number): Promise<Vehiculo | undefined> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('vehiculos', 'readonly');
      const req = tx.objectStore('vehiculos').get(id);
      req.onsuccess = () => resolve(req.result as Vehiculo | undefined);
      req.onerror = () => reject(req.error);
    });
  }

  async actualizarVehiculo(vehiculo: Vehiculo): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('vehiculos', 'readwrite');
      const req = tx.objectStore('vehiculos').put(vehiculo);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async listarAlquileres(): Promise<Alquiler[]> {
    const db = await this.dbPromise;
    const lista = await this.getAll<Alquiler>(db, 'alquileres');
    return lista.sort((a, b) => b.id - a.id);
  }

  async obtenerAlquilerPorId(id: number): Promise<Alquiler | undefined> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('alquileres', 'readonly');
      const req = tx.objectStore('alquileres').get(id);
      req.onsuccess = () => resolve(req.result as Alquiler | undefined);
      req.onerror = () => reject(req.error);
    });
  }

  async registrarAlquiler(alquiler: Omit<Alquiler, 'id'>): Promise<number> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('alquileres', 'readwrite');
      const req = tx.objectStore('alquileres').add(alquiler);
      req.onsuccess = () => resolve(Number(req.result));
      req.onerror = () => reject(req.error);
    });
  }

  async actualizarAlquiler(alquiler: Alquiler): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('alquileres', 'readwrite');
      const req = tx.objectStore('alquileres').put(alquiler);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}