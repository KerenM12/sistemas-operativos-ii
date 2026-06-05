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
    <main class="access-page">
      <section class="access-card">
        <div class="access-copy">
          <span class="eyebrow">Acceso Atlas</span>
          <h1>Entra para emitir tickets y consultar reservas.</h1>
          <p>El mismo backend JWT, ahora con una puerta de acceso mas directa para cliente o administrador.</p>
        </div>
        <form class="login-box" (ngSubmit)="submit()">
          <div class="box-head"><mat-icon>shield_lock</mat-icon><div><span>Paso seguro</span><h2>Iniciar sesion</h2></div></div>
          <label><span>Correo</span><input type="email" name="email" autocomplete="username" [(ngModel)]="email" placeholder="admin@airport.local"></label>
          <label><span>Clave</span><input type="password" name="password" autocomplete="current-password" [(ngModel)]="password" placeholder="Tu contrasena"></label>
          @if (error()) { <p class="error"><mat-icon>error</mat-icon>{{error()}}</p> }
          <button mat-flat-button color="primary"><mat-icon>login</mat-icon> Entrar al panel</button>
          <a routerLink="/register">Crear una cuenta nueva</a>
        </form>
      </section>
    </main>
  `,
  styles: [`
    .access-page { background: #1d2528; min-height: calc(100vh - 120px); padding: clamp(22px, 6vw, 72px); }
    .access-card { background: #fffdf8; border-radius: 8px; display: grid; gap: 0; grid-template-columns: 1.1fr .9fr; margin: auto; max-width: 1120px; min-height: 560px; overflow: hidden; }
    .access-copy { background: linear-gradient(180deg, rgba(17,63,69,.88), rgba(29,37,40,.92)), url('https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=1300&q=80') center/cover; color: white; padding: clamp(34px, 6vw, 70px); }
    .eyebrow, .box-head span { color: #f4c95d; font-size: 12px; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
    h1 { font-size: clamp(40px, 6vw, 72px); line-height: .95; margin: 90px 0 18px; } .access-copy p { color: #d8d0c3; font-size: 20px; line-height: 1.45; max-width: 560px; }
    .login-box { align-self: center; display: grid; gap: 16px; padding: clamp(24px, 5vw, 54px); }
    .box-head { align-items: center; display: flex; gap: 12px; }.box-head mat-icon { background: #cc5a36; border-radius: 6px; color: white; height: 44px; padding: 10px; width: 44px; }.box-head h2 { font-size: 36px; margin: 2px 0 0; }
    label { display: grid; gap: 7px; } label span { color: #6c6254; font-weight: 900; } input { border: 1px solid #d8d0c3; border-radius: 6px; min-height: 54px; outline: 0; padding: 0 14px; } input:focus { border-color: #113f45; box-shadow: 0 0 0 4px rgba(17,63,69,.12); }
    .error { align-items: center; background: #fff1ed; border-radius: 6px; color: #9f341f; display: flex; gap: 8px; margin: 0; padding: 10px; }
    .login-box a { color: #113f45; font-weight: 900; text-align: center; }
    @media (max-width: 840px) { .access-card { grid-template-columns: 1fr; } h1 { margin-top: 40px; } }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService); private router = inject(Router);
  email = ''; password = ''; error = signal('');
  submit() { this.error.set(''); if (!this.email || !this.password) { this.error.set('Ingresa tu correo y contrasena.'); return; } this.auth.login(this.email, this.password).subscribe({ next: response => this.router.navigateByUrl(response.user.role === 'ADMIN' ? '/admin' : '/'), error: err => this.error.set(err?.error?.message ?? 'Credenciales invalidas.') }); }
}
