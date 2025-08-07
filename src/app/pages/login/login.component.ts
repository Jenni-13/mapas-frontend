// src/app/pages/login/login.component.ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  username: string = '';
  password: string = '';

  constructor(private apiService: ApiService, private router: Router) {}

  onSubmit() {
    const loginData = { username: this.username, password: this.password };
    this.apiService.login(loginData).subscribe({
      next: (response: any) => {
        console.log('Login exitoso', response);
        sessionStorage.setItem('rol', response.rol);

        if (response.rol === 'admin') {
          this.router.navigate(['/admin']);
        } else if (response.rol === 'delivery') {
          this.router.navigate(['/delivery']);
        } else {
          alert('Rol no reconocido');
        }
      },
      error: (err: any) => {
        console.error('Error de login', err);
        alert('Credenciales incorrectas');
      },
    });
  }
}
