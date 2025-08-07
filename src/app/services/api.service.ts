// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly API_URL = 'http://localhost:3000/api'; // Ajusta según tu backend

  constructor(private http: HttpClient) {}

  login(credentials: { username: string; password: string }) {
    return this.http.post(`${this.API_URL}/login`, credentials); // Ejemplo: /auth/login
  }

  // ================== MÉTODOS PARA ADMIN ================== //
  getDeliveries() {
    return this.http.get(`${this.API_URL}/deliveries`);
  }

  getAvailablePackages() {
    return this.http.get(`${this.API_URL}/packages`);
  }

  assignPackage(deliveryId: number, packageId: number) {
    return this.http.post(`${this.API_URL}/assign-package`, { deliveryId, packageId });
  }

  // ================== MÉTODOS PARA DELIVERY ================== //
   getAssignedPackages(deliveryId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/my-packages/${deliveryId}`);
  }

  updatePackageStatus(packageId: string, newStatus: string): Observable<any> {
    return this.http.put(`${this.API_URL}/update-package-status/${packageId}`, { newStatus });
  }
}


