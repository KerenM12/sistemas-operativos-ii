import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <header class="command-header">
      <a routerLink="/" class="brand" aria-label="Atlas Flight Hub inicio">
        <span class="brand-mark"><mat-icon>near_me</mat-icon></span>
        <span><strong>Atlas</strong><small>Flight Hub</small></span>
      </a>

      <nav class="nav-links" aria-label="Navegacion principal">
        <a routerLink="/">Explorar</a>
        @if (isLogged()) { <a routerLink="/client">Mis tickets</a> }
        @if (isAdmin()) { <a routerLink="/admin">Control</a> }
      </nav>

      <div class="session-actions">
        @if (isLogged()) {
          <a routerLink="/client" class="session-pill"><mat-icon>confirmation_number</mat-icon> Tickets</a>
          <button type="button" class="icon-button" aria-label="Cerrar sesion" (click)="auth.logout()"><mat-icon>logout</mat-icon></button>
        } @else {
          <a routerLink="/login" class="ghost-link">Entrar</a>
          <a routerLink="/register" class="session-pill"><mat-icon>person_add</mat-icon> Cuenta</a>
        }
      </div>
    </header>

    @if (noticeVisible()) {
      <aside class="deploy-ribbon">
        <mat-icon>dns</mat-icon>
        <span>Plataforma lista para Kubernetes, Oracle y despliegue en dos VPS.</span>
        <button type="button" aria-label="Ocultar aviso" (click)="noticeVisible.set(false)"><mat-icon>close</mat-icon></button>
      </aside>
    }

    <router-outlet />
  `,
  styles: [`
    .command-header {
      align-items: center;
      background: rgba(255, 253, 248, .96);
      border-bottom: 1px solid #d8d0c3;
      display: grid;
      gap: 18px;
      grid-template-columns: auto 1fr auto;
      min-height: 76px;
      padding: 0 clamp(14px, 6vw, 86px);
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .brand, .nav-links, .session-actions, .session-pill, .icon-button, .deploy-ribbon { align-items: center; display: flex; }
    .brand { gap: 12px; min-width: 0; }
    .brand-mark {
      background: #113f45;
      border-radius: 6px;
      color: #f4c95d;
      display: grid;
      height: 42px;
      place-items: center;
      width: 42px;
    }
    .brand span:last-child { display: grid; line-height: 1; }
    .brand strong { font-size: 22px; }
    .brand small { color: #6c6254; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
    .nav-links { gap: clamp(14px, 3vw, 34px); justify-content: center; font-weight: 900; }
    .nav-links a { border-bottom: 2px solid transparent; padding: 27px 0 24px; }
    .nav-links a:hover { border-color: #cc5a36; color: #113f45; }
    .session-actions { gap: 10px; justify-content: flex-end; }
    .ghost-link { color: #113f45; font-weight: 900; }
    .session-pill {
      background: #cc5a36;
      border-radius: 6px;
      color: white;
      font-weight: 900;
      gap: 8px;
      min-height: 42px;
      padding: 0 14px;
      white-space: nowrap;
    }
    .session-pill mat-icon { font-size: 20px; height: 20px; width: 20px; }
    .icon-button {
      background: #1d2528;
      border: 0;
      border-radius: 6px;
      color: white;
      cursor: pointer;
      height: 42px;
      justify-content: center;
      width: 42px;
    }
    .deploy-ribbon {
      background: #113f45;
      color: white;
      gap: 10px;
      justify-content: center;
      min-height: 44px;
      padding: 8px 54px;
      position: relative;
      text-align: center;
    }
    .deploy-ribbon button {
      background: transparent;
      border: 0;
      color: white;
      cursor: pointer;
      position: absolute;
      right: 16px;
      top: 8px;
    }
    @media (max-width: 760px) {
      .command-header { grid-template-columns: 1fr auto; padding: 12px; }
      .nav-links { grid-column: 1 / -1; justify-content: flex-start; overflow-x: auto; }
      .nav-links a { background: #ebe4d8; border: 0; border-radius: 6px; padding: 8px 12px; white-space: nowrap; }
      .brand small, .ghost-link { display: none; }
      .deploy-ribbon { justify-content: flex-start; padding-left: 12px; text-align: left; }
    }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
  noticeVisible = signal(true);
  isLogged = computed(() => this.auth.isAuthenticated());
  isAdmin = computed(() => this.auth.isAdmin());
}
