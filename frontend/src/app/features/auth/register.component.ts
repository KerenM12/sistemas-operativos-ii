import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <main class="signup-page">
      <form class="signup-panel" (ngSubmit)="submit()">
        <div class="signup-head"><span>Nuevo pasajero</span><h1>Crear perfil para comprar tickets.</h1><p>Estos datos alimentan el mismo flujo de reservas y emision PDF.</p></div>
        <div class="form-grid">
          <label><span>Nombre completo</span><input name="fullName" autocomplete="name" [(ngModel)]="fullName"></label>
          <label><span>Email</span><input name="email" type="email" autocomplete="email" [(ngModel)]="email"></label>
          <label><span>Contrasena</span><input name="password" type="password" autocomplete="new-password" [(ngModel)]="password"></label>
          <label><span>Telefono</span><input name="phone" autocomplete="tel" [(ngModel)]="phone"></label>
          <label class="wide"><span>Documento</span><input name="documentNumber" [(ngModel)]="documentNumber"></label>
        </div>
        @if (error()) { <p class="error"><mat-icon>error</mat-icon>{{error()}}</p> }
        <div class="actions"><button mat-flat-button color="primary"><mat-icon>person_add</mat-icon> Crear y entrar</button><a routerLink="/login">Ya tengo cuenta</a></div>
      </form>
    </main>
  `,
  styles: [`
    .signup-page { background: linear-gradient(135deg, #f4f1ea 0%, #dfe9e8 100%); min-height: calc(100vh - 120px); padding: clamp(20px, 5vw, 60px); }
    .signup-panel { background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 8px; box-shadow: 0 18px 46px rgba(29,37,40,.12); display: grid; gap: 20px; margin: auto; max-width: 880px; padding: clamp(24px, 5vw, 50px); }
    .signup-head span { color: #cc5a36; font-size: 12px; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }.signup-head h1 { font-size: clamp(34px, 5vw, 58px); line-height: 1; margin: 8px 0; }.signup-head p { color: #6c6254; margin: 0; }
    .form-grid { display: grid; gap: 14px; grid-template-columns: repeat(2, 1fr); }.wide { grid-column: 1 / -1; } label { display: grid; gap: 7px; } label span { color: #6c6254; font-weight: 900; } input { border: 1px solid #d8d0c3; border-radius: 6px; min-height: 54px; outline: 0; padding: 0 14px; } input:focus { border-color: #113f45; box-shadow: 0 0 0 4px rgba(17,63,69,.12); }
    .actions { align-items: center; display: flex; gap: 16px; }.actions a { color: #113f45; font-weight: 900; }.error { align-items: center; background: #fff1ed; border-radius: 6px; color: #9f341f; display: flex; gap: 8px; margin: 0; padding: 10px; }
    @media (max-width: 680px) { .form-grid { grid-template-columns: 1fr; }.actions { align-items: stretch; display: grid; } }
  `]
})
export class RegisterComponent {
  private auth = inject(AuthService); private router = inject(Router);
  fullName = ''; email = ''; password = ''; phone = ''; documentNumber = ''; error = signal('');
  submit() { this.error.set(''); if (!this.fullName || !this.email || this.password.length < 8) { this.error.set('Completa nombre, correo y una contrasena de al menos 8 caracteres.'); return; } this.auth.register({ fullName: this.fullName, email: this.email, password: this.password, phone: this.phone, documentNumber: this.documentNumber }).subscribe({ next: () => this.router.navigateByUrl('/client'), error: err => this.error.set(err?.error?.message ?? 'No fue posible crear la cuenta.') }); }
}
