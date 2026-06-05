import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { Flight, Seat } from '../../core/models';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, MatButtonModule, MatIconModule],
  template: `
    <main class="checkout-shell">
      @if (flight(); as f) {
        <aside class="trip-rail">
          <span class="eyebrow">Compra en curso</span>
          <h1>{{f.origin.iataCode}} <mat-icon>east</mat-icon> {{f.destination.iataCode}}</h1>
          <p>{{f.origin.city}} a {{f.destination.city}}</p>
          <dl><div><dt>Vuelo</dt><dd>{{f.flightNumber}}</dd></div><div><dt>Salida</dt><dd>{{f.departureTime | date:'dd MMM HH:mm'}}</dd></div><div><dt>Total</dt><dd>{{f.price | currency:'USD'}}</dd></div></dl>
        </aside>
      }

      <section class="purchase-flow">
        <header class="flow-head"><span>Paso 2</span><h2>Elige asiento y emite ticket</h2><p>El pago es simulado; al aprobarse se reserva el asiento, se genera PDF y puede enviarse por correo.</p></header>
        <div class="flow-grid">
          <article class="seat-panel">
            <div class="section-title"><mat-icon>event_seat</mat-icon><div><h3>Mapa de cabina</h3><p>Verde seleccionado, gris ocupado.</p></div></div>
            <div class="cabin-map">
              @for (seat of seats(); track seat.id) {
                <button type="button" [disabled]="!seat.available" [class.selected]="seat.seatNumber === selected" [class.taken]="!seat.available" (click)="selected = seat.seatNumber">{{seat.seatNumber}}</button>
              }
            </div>
          </article>

          <article class="payment-panel">
            <div class="section-title"><mat-icon>credit_card</mat-icon><div><h3>Pago demo</h3><p>Completa o autollenar para demostracion.</p></div></div>
            <button type="button" class="demo-payment" (click)="fillDemoPayment()"><mat-icon>bolt</mat-icon> Autollenar datos</button>
            <label><span>Numero de tarjeta</span><input [(ngModel)]="cardNumber" inputmode="numeric" maxlength="19" autocomplete="cc-number" placeholder="4111 1111 1111 1111"></label>
            <label><span>Titular</span><input [(ngModel)]="cardHolder" autocomplete="cc-name" placeholder="Nombre en tarjeta"></label>
            <div class="payment-row"><label><span>Vence</span><input [(ngModel)]="expiry" maxlength="5" autocomplete="cc-exp" placeholder="MM/AA"></label><label><span>CVV</span><input [(ngModel)]="cvv" maxlength="4" autocomplete="cc-csc" placeholder="123"></label></div>
            @if (error()) { <p class="error"><mat-icon>error</mat-icon>{{error()}}</p> }
            <button mat-flat-button color="primary" [disabled]="!selected || submitting()" (click)="checkout()"><mat-icon>lock</mat-icon>{{submitting() ? 'Procesando...' : 'Confirmar compra'}}</button>
          </article>
        </div>
      </section>
    </main>
  `,
  styles: [`
    .checkout-shell { display: grid; gap: 22px; grid-template-columns: 360px 1fr; margin: 0 auto; max-width: 1280px; padding: 28px 18px; }
    .trip-rail { background: #113f45; border-radius: 8px; color: white; min-height: 620px; padding: 26px; position: sticky; top: 100px; }
    .eyebrow, .flow-head span { color: #f4c95d; font-size: 12px; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
    .trip-rail h1 { align-items: center; display: flex; font-size: 44px; gap: 12px; margin: 18px 0 8px; }.trip-rail p { color: #c8dddd; font-size: 18px; }
    dl { border-top: 1px solid rgba(255,255,255,.18); display: grid; gap: 14px; margin-top: 30px; padding-top: 20px; } dt { color: #c8dddd; font-size: 12px; font-weight: 900; text-transform: uppercase; } dd { font-size: 24px; font-weight: 900; margin: 2px 0 0; }
    .purchase-flow { display: grid; gap: 18px; }.flow-head { background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 8px; padding: 22px; }.flow-head h2 { font-size: clamp(30px, 4vw, 48px); margin: 6px 0; }.flow-head p { color: #6c6254; margin: 0; }
    .flow-grid { display: grid; gap: 18px; grid-template-columns: 1.1fr .9fr; }.seat-panel, .payment-panel { background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 8px; display: grid; gap: 16px; padding: 20px; }
    .section-title { align-items: center; display: flex; gap: 12px; }.section-title mat-icon { background: #ebe4d8; border-radius: 6px; color: #113f45; height: 42px; padding: 9px; width: 42px; }.section-title h3 { margin: 0; }.section-title p { color: #6c6254; margin: 2px 0 0; }
    .cabin-map { background: #ebe4d8; border-radius: 90px 90px 8px 8px; display: grid; gap: 10px 14px; grid-template-columns: repeat(6, minmax(42px, 1fr)); padding: 50px 22px 22px; position: relative; }.cabin-map::before { background: #d1c6b7; border-radius: 60px 60px 0 0; content: ''; height: 24px; left: 24%; position: absolute; right: 24%; top: 14px; }.cabin-map button { background: #fffdf8; border: 1px solid #cbbfad; border-radius: 6px; cursor: pointer; font-weight: 900; min-height: 44px; }.cabin-map button:nth-child(6n + 4) { margin-left: 18px; }.cabin-map button.selected { background: #2f9c67; border-color: #2f9c67; color: white; }.cabin-map button.taken { background: #d5d0c8; color: #8a8175; cursor: not-allowed; text-decoration: line-through; }
    label { display: grid; gap: 7px; } label span { color: #6c6254; font-weight: 900; } input { border: 1px solid #d8d0c3; border-radius: 6px; min-height: 52px; outline: 0; padding: 0 12px; } input:focus { border-color: #113f45; box-shadow: 0 0 0 4px rgba(17,63,69,.12); }.payment-row { display: grid; gap: 12px; grid-template-columns: 1fr 1fr; }
    .demo-payment { align-items: center; background: #f4c95d; border: 0; border-radius: 6px; color: #1d2528; cursor: pointer; display: inline-flex; font-weight: 900; gap: 8px; justify-content: center; min-height: 44px; padding: 0 14px; width: fit-content; }.error { align-items: center; background: #fff1ed; border-radius: 6px; color: #9f341f; display: flex; gap: 8px; margin: 0; padding: 10px; }
    @media (max-width: 980px) { .checkout-shell, .flow-grid { grid-template-columns: 1fr; }.trip-rail { min-height: auto; position: static; }.cabin-map button:nth-child(6n + 4) { margin-left: 0; } }
    @media (max-width: 640px) { .cabin-map { grid-template-columns: repeat(4, 1fr); }.payment-row { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent {
  private api = inject(ApiService); private route = inject(ActivatedRoute); private router = inject(Router);
  flightId = Number(this.route.snapshot.paramMap.get('flightId')); flight = signal<Flight | null>(null); seats = signal<Seat[]>([]); selected = ''; submitting = signal(false); error = signal(''); cardNumber = ''; cardHolder = ''; expiry = ''; cvv = '';
  ngOnInit() { this.api.flights().subscribe(flights => this.flight.set(flights.find(f => f.id === this.flightId) ?? null)); this.api.seats(this.flightId).subscribe(seats => this.seats.set(seats)); }
  checkout() { if (!this.selected || this.submitting()) return; if (!this.cardNumber || !this.cardHolder || !this.expiry || !this.cvv) { this.error.set('Completa los datos de pago para emitir el ticket.'); return; } this.error.set(''); this.submitting.set(true); this.api.reserve(this.flightId, this.selected).pipe(switchMap(reservation => this.api.pay(reservation.code, { cardNumber: this.cardNumber, cardHolder: this.cardHolder, expiry: this.expiry, cvv: this.cvv })), finalize(() => this.submitting.set(false))).subscribe({ next: payment => { if (payment.status !== 'APPROVED') { this.error.set('El banco rechazo el pago. El asiento fue liberado para intentar de nuevo.'); this.selected = ''; this.api.seats(this.flightId).subscribe(seats => this.seats.set(seats)); return; } this.router.navigateByUrl('/client', { state: { ticketEmailSent: payment.ticketEmailSent, ticketEmailMessage: payment.ticketEmailMessage, authorizationCode: payment.authorizationCode } }); }, error: err => this.error.set(err?.error?.message ?? 'No fue posible completar el pago.') }); }
  fillDemoPayment() { this.cardNumber = '4111111111111111'; this.cardHolder = 'Cliente Atlas Demo'; this.expiry = '12/30'; this.cvv = '123'; }
}
