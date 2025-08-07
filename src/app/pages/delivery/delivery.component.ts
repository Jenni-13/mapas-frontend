import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';

interface Package {
  id: string;
  direccion_entrega: string;
  status: 'En transito' | 'Entregado' | 'Regresado';
}

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delivery.component.html',
  styleUrls: ['./delivery.component.css']
})
export class DeliveryComponent implements OnInit, OnDestroy {
  packages: Package[] = [];
  currentLocation: L.LatLng | null = null;
  private map: any;
  private L: any;
  private marker: any;
  private deliveryId = 1;

  constructor(
    private api: ApiService,
    private socketService: SocketService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngOnInit(): Promise<void> {
    if (isPlatformBrowser(this.platformId)) {
      await this.loadLeaflet();
      this.initMap();
      this.loadPackages();
      this.setupLocationTracking();
    }
  }

  private async loadLeaflet(): Promise<void> {
    this.L = await import('leaflet');
    // Solución para iconos rotos
    delete (this.L as any).Icon.Default.prototype._getIconUrl;
    this.L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'assets/marker-icon-2x.png',
      iconUrl: 'assets/marker-icon.png',
      shadowUrl: 'assets/marker-shadow.png'
    });
  }

 
  private initMap() {
    if (!this.L) return; // Evitar error si no se cargó Leaflet

    this.map = this.L.map('delivery-map').setView([-12.0464, -77.0428], 13);
    this.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
  }


  private loadPackages(): void {
  this.api.getAssignedPackages(this.deliveryId).subscribe({
    next: (packages: Package[]) => {
      this.packages = packages;
    },
    error: (err: any) => console.error('Error loading packages:', err)
  });
}

  private setupLocationTracking(): void {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (pos: GeolocationPosition) => {
          this.currentLocation = new this.L.LatLng(pos.coords.latitude, pos.coords.longitude);
          this.updateMapMarker();
         if (this.currentLocation) {
  this.socketService.emit('position-update', {
    lat: this.currentLocation.lat,
    lng: this.currentLocation.lng,
    deliveryId: this.deliveryId
  });
}
        },
        (err: GeolocationPositionError) => console.error('Geolocation error:', err),
        { enableHighAccuracy: true }
      );
    }
  }

 private updateMapMarker(): void {
  if (!this.L || !this.currentLocation) return;
  
  if (this.marker) {
    this.map.removeLayer(this.marker);
  }
  
  this.marker = this.L.marker(this.currentLocation)
    .addTo(this.map)
    .bindPopup('¡Estás aquí!');
  
  this.map.setView(this.currentLocation, 15);
}

  updatePackageStatus(pkgId: string, newStatus: 'En transito' | 'Entregado' | 'Regresado'): void {
    this.api.updatePackageStatus(pkgId, newStatus).subscribe({
      next: () => this.loadPackages(),
      error: (err: any) => console.error('Error updating status:', err)
    });
  }

  ngOnDestroy(): void {
    if (this.map) this.map.remove();
  }
}