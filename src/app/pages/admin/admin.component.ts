import { Component, OnInit } from '@angular/core';
// import * as L from 'leaflet'; // <-- Quita esta importación estática
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    Tag,
    Dialog,
    Button,
    Card
  ],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  deliveries: any[] = []; 
  packages: any[] = [];
  selectedDelivery: any = null;
  selectedPackage: any = null;

  private L: any;  // Aquí guardaremos la librería Leaflet importada dinámicamente
  private map!: any;  // Ahora tipo any para evitar problemas TS
  private markers: any[] = [];

  constructor(
    private api: ApiService,
    private socket: SocketService
  ) {}

  async ngOnInit() {
    await this.loadLeaflet();

    this.loadData();
    this.initSocket();
    this.initMap();
  }

 private async loadLeaflet() {
  if (typeof window !== 'undefined') {
    try {
      const leafletModule = await import('leaflet');
      this.L = leafletModule.default || leafletModule; // Compatibilidad con ESM
      await this.loadLeafletStyles(); // Cargar CSS dinámicamente
    } catch (error) {
      console.error('Error al cargar Leaflet:', error);
    }
  }
}

private async loadLeafletStyles() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  document.head.appendChild(link);
}

  private loadData() {
    this.api.getDeliveries().subscribe((data: any) => {
      this.deliveries = data;
      this.updateMarkers();
    });
    this.api.getAvailablePackages().subscribe((data: any) => {
      this.packages = data;
    });
  }

  private initMap() {
    if (!this.L) return; // Evitar error si no se cargó Leaflet

    this.map = this.L.map('admin-map').setView([-12.0464, -77.0428], 13);
    this.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
  }

  private updateMarkers() {
    if (!this.L) return;

    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    this.deliveries.forEach(d => {
      const marker = this.L.marker([d.lat, d.lng])
        .bindPopup(`<b>${d.nombre}</b><br>Estado: ${d.status}`)
        .addTo(this.map);
      this.markers.push(marker);
    });
  }

  private initSocket() {
    this.socket.listen('delivery-update').subscribe(() => {
      this.loadData();
    });
  }

  assignPackage() {
    if (this.selectedDelivery && this.selectedPackage) {
      this.api.assignPackage(this.selectedDelivery.id, this.selectedPackage.id)
        .subscribe(() => {
          this.selectedDelivery = null;
          this.selectedPackage = null;
          this.loadData();
        });
    }
  }
}
