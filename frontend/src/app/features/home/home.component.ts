import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { Airport, Flight } from '../../core/models';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, MatButtonModule, MatIconModule],
  animations: [
    trigger('heroIn', [transition(':enter', [style({ opacity: 0, transform: 'translateY(16px)' }), animate('360ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))])]),
    trigger('flightList', [transition('* => *', [query(':enter', [style({ opacity: 0, transform: 'translateY(10px)' }), stagger(35, animate('220ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })))], { optional: true })])])
  ],
  template: `
    <section class="itinerary-hero" @heroIn>
      <div class="hero-copy">
        <span class="eyebrow">Centro de itinerarios</span>
        <h1>Arma tu ruta, confirma asiento y recibe ticket digital.</h1>
        <p>Una experiencia tipo consola: menos ruido, mas control para reservar vuelos nacionales e internacionales.</p>
        <div class="hero-stats">
          <strong>{{airports().length || '...'}}</strong><span>aeropuertos</span>
          <strong>{{flights().length || '...'}}</strong><span>vuelos visibles</span>
        </div>
      </div>

      <form class="route-planner" (ngSubmit)="load()">
        <div class="planner-head">
          <div>
            <span>Paso 1</span>
            <h2>Define la ruta</h2>
          </div>
          <button type="button" (click)="swapAirports()" aria-label="Intercambiar ruta"><mat-icon>swap_vert</mat-icon></button>
        </div>

        <label class="field" [class.open]="activePicker === 'origin'">
          <span>Origen</span>
          <input [(ngModel)]="originText" name="origin" autocomplete="off" (focus)="activePicker = 'origin'" (input)="onAirportInput('origin')">
          @if (activePicker === 'origin') { <div class="airport-menu">@for (airport of filteredAirports(originText); track airport.id) { <button type="button" (mousedown)="pickAirport('origin', airport)"><strong>{{airport.iataCode}}</strong><span>{{airport.city}}, {{airport.country}}</span></button> } @empty { <p>Sin coincidencias.</p> }</div> }
        </label>
        <label class="field" [class.open]="activePicker === 'destination'">
          <span>Destino</span>
          <input [(ngModel)]="destinationText" name="destination" autocomplete="off" (focus)="activePicker = 'destination'" (input)="onAirportInput('destination')">
          @if (activePicker === 'destination') { <div class="airport-menu">@for (airport of filteredAirports(destinationText); track airport.id) { <button type="button" (mousedown)="pickAirport('destination', airport)"><strong>{{airport.iataCode}}</strong><span>{{airport.city}}, {{airport.country}}</span></button> } @empty { <p>Sin coincidencias.</p> }</div> }
        </label>

        <div class="planner-row">
          <label class="field"><span>Salida</span><input type="date" name="departure" [min]="minDate" [(ngModel)]="departureDate"></label>
          <label class="field"><span>Viajeros</span><select name="passengers" [(ngModel)]="passengers"><option [ngValue]="1">1 persona</option><option [ngValue]="2">2 personas</option><option [ngValue]="3">3 personas</option><option [ngValue]="4">4 personas</option></select></label>
        </div>
        @if (searchError()) { <p class="search-error"><mat-icon>error</mat-icon>{{searchError()}}</p> }
        <button class="primary-action" type="submit"><mat-icon>search</mat-icon> Consultar disponibilidad</button>
      </form>
    </section>

    <main class="page home-page">
      <section class="quick-board">
        <div><span class="eyebrow">Rutas rapidas</span><h2>Atajos desde Guatemala</h2></div>
        <div class="destination-pills">@for (item of quickDestinations; track item.code) { <button type="button" (click)="pickDestination(item.code)">{{item.code}}<span>{{item.city}}</span></button> }</div>
      </section>

      <section id="flight-results" class="results-layout" @flightList>
        <aside class="results-summary">
          <span class="eyebrow">Paso 2</span>
          <h2>{{lastSearch()}}</h2>
          <p>Selecciona una opcion; el siguiente paso abre el mapa de asientos y pago simulado.</p>
          <button type="button" (click)="setOrigin('GUA')">Ver todas las salidas GUA</button>
        </aside>
        <div class="flight-list">
          @if (flights().length) {
            @for (flight of flights(); track flight.id) {
              <article class="flight-row">
                <div class="flight-code"><strong>{{flight.origin.iataCode}}</strong><mat-icon>east</mat-icon><strong>{{flight.destination.iataCode}}</strong></div>
                <div class="flight-detail"><span>{{flight.flightNumber}} / {{flight.airplane.airline}}</span><h3>{{flight.origin.city}} a {{flight.destination.city}}</h3><p>{{flight.departureTime | date:'EEE d MMM, HH:mm'}} - {{flight.arrivalTime | date:'HH:mm'}} · {{flight.availableSeats}} asientos</p></div>
                <div class="fare"><span>Tarifa</span><strong>{{flight.price | currency:'USD':'symbol':'1.0-0'}}</strong></div>
                <a class="choose" [routerLink]="['/checkout', flight.id]">Continuar</a>
              </article>
            }
          } @else {
            <article class="empty-state"><mat-icon>route</mat-icon><h3>No hay vuelos para esta combinacion</h3><p>Prueba otro destino o deja el campo destino vacio para listar salidas del origen.</p></article>
          }
        </div>
      </section>

      <section class="experience-grid">
        @for (card of destinationCards; track card.code) {
          <article [style.background-image]="destinationBackground(card.image)"><span>{{card.code}}</span><h3>{{card.city}}</h3><p>{{card.copy}}</p><button type="button" (click)="pickDestination(card.code)">Explorar</button></article>
        }
      </section>
    </main>
  `,
  styles: [`
    .itinerary-hero { background: #1d2528; color: #fffdf8; display: grid; gap: 28px; grid-template-columns: 1fr 520px; padding: clamp(28px, 7vw, 88px); }
    .eyebrow { color: #cc5a36; font-size: 12px; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
    .hero-copy h1 { font-size: clamp(42px, 7vw, 82px); line-height: .94; margin: 12px 0 16px; max-width: 850px; }
    .hero-copy p { color: #d8d0c3; font-size: 20px; line-height: 1.45; max-width: 660px; }
    .hero-stats { border-top: 1px solid rgba(255,255,255,.16); display: grid; gap: 8px 18px; grid-template-columns: auto auto auto auto; margin-top: 38px; max-width: 520px; padding-top: 22px; }
    .hero-stats strong { color: #f4c95d; font-size: 34px; }.hero-stats span { align-self: center; color: #d8d0c3; font-weight: 800; }
    .route-planner { align-self: start; background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 8px; color: #1d2528; display: grid; gap: 14px; padding: 20px; }
    .planner-head { align-items: center; display: flex; justify-content: space-between; }.planner-head span { color: #cc5a36; font-size: 12px; font-weight: 900; text-transform: uppercase; }.planner-head h2 { margin: 2px 0 0; }.planner-head button { background: #ebe4d8; border: 0; border-radius: 6px; cursor: pointer; height: 42px; width: 42px; }
    .field { border: 1px solid #d8d0c3; border-radius: 6px; display: grid; gap: 6px; padding: 11px 12px; position: relative; }.field:focus-within, .field.open { border-color: #113f45; box-shadow: 0 0 0 4px rgba(17,63,69,.12); }.field span { color: #6c6254; font-size: 12px; font-weight: 900; text-transform: uppercase; }.field input, .field select { background: transparent; border: 0; color: #1d2528; font-weight: 900; min-height: 28px; outline: 0; width: 100%; }
    .planner-row { display: grid; gap: 12px; grid-template-columns: 1fr 1fr; }.primary-action { align-items: center; background: #cc5a36; border: 0; border-radius: 6px; color: white; cursor: pointer; display: flex; font-weight: 900; gap: 8px; justify-content: center; min-height: 52px; }
    .airport-menu { background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 6px; box-shadow: 0 18px 40px rgba(29,37,40,.18); display: grid; gap: 4px; left: 0; max-height: 280px; overflow: auto; padding: 8px; position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; }.airport-menu button { background: transparent; border: 0; border-radius: 4px; cursor: pointer; display: grid; grid-template-columns: 54px 1fr; padding: 10px; text-align: left; }.airport-menu button:hover { background: #ebe4d8; }.airport-menu strong { color: #113f45; }.airport-menu p { color: #6c6254; margin: 8px; }
    .search-error { align-items: center; background: #fff1ed; border-radius: 6px; color: #9f341f; display: flex; gap: 8px; margin: 0; padding: 10px; }
    .home-page { display: grid; gap: 24px; }.quick-board { align-items: start; display: grid; gap: 18px; grid-template-columns: 280px 1fr; }.quick-board h2 { margin: 4px 0 0; }.destination-pills { display: grid; gap: 10px; grid-template-columns: repeat(4, 1fr); }.destination-pills button { background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 6px; cursor: pointer; display: grid; font-weight: 900; padding: 12px; text-align: left; }.destination-pills span { color: #6c6254; font-size: 12px; margin-top: 4px; }
    .results-layout { display: grid; gap: 18px; grid-template-columns: 300px 1fr; }.results-summary { background: #113f45; border-radius: 8px; color: white; padding: 22px; }.results-summary h2 { font-size: 28px; line-height: 1.05; }.results-summary p { color: #c8dddd; }.results-summary button { background: #f4c95d; border: 0; border-radius: 6px; color: #1d2528; cursor: pointer; font-weight: 900; min-height: 42px; padding: 0 12px; }
    .flight-list { display: grid; gap: 12px; }.flight-row { align-items: center; background: #fffdf8; border: 1px solid #d8d0c3; border-radius: 8px; display: grid; gap: 16px; grid-template-columns: 130px 1fr 100px auto; padding: 16px; }.flight-code { align-items: center; color: #113f45; display: flex; gap: 8px; }.flight-detail span { color: #cc5a36; font-size: 12px; font-weight: 900; text-transform: uppercase; }.flight-detail h3 { margin: 4px 0; }.flight-detail p, .fare span { color: #6c6254; margin: 0; }.fare strong { display: block; font-size: 24px; }.choose { background: #1d2528; border-radius: 6px; color: white; font-weight: 900; padding: 12px 16px; text-align: center; }
    .empty-state { background: #fffdf8; border: 1px dashed #b8ad9e; border-radius: 8px; padding: 36px; text-align: center; }.empty-state mat-icon { color: #cc5a36; font-size: 46px; height: 46px; width: 46px; }
    .experience-grid { display: grid; gap: 14px; grid-template-columns: repeat(4, 1fr); }.experience-grid article { align-content: end; background-position: center; background-size: cover; border-radius: 8px; color: white; display: grid; min-height: 250px; padding: 18px; position: relative; }.experience-grid span { background: #f4c95d; border-radius: 4px; color: #1d2528; font-weight: 900; padding: 5px 9px; position: absolute; right: 14px; top: 14px; }.experience-grid h3 { font-size: 26px; margin: 0 0 8px; }.experience-grid p { margin: 0 0 12px; }.experience-grid button { background: white; border: 0; border-radius: 6px; color: #1d2528; cursor: pointer; font-weight: 900; justify-self: start; padding: 9px 12px; }
    @media (max-width: 1040px) { .itinerary-hero, .results-layout, .quick-board { grid-template-columns: 1fr; }.destination-pills, .experience-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 680px) { .itinerary-hero { padding: 22px 12px; }.planner-row, .flight-row, .destination-pills, .experience-grid { grid-template-columns: 1fr; }.hero-stats { grid-template-columns: auto 1fr; }.choose { display: block; }.airport-menu { position: fixed; left: 12px; right: 12px; top: auto; bottom: 12px; } }
  `]
})
export class HomeComponent {
  private api = inject(ApiService);
  flights = signal<Flight[]>([]);
  airports = signal<Airport[]>([]);
  lastSearch = signal('Salidas proximas desde Ciudad de Guatemala');
  searchError = signal('');
  origin = 'GUA'; destination = 'FRS'; originText = 'Ciudad de Guatemala (GUA)'; destinationText = 'Flores (FRS)';
  activePicker: 'origin' | 'destination' | '' = '';
  tripType: 'round' | 'oneway' = 'oneway'; useCredits = false; passengers = 1;
  minDate = this.isoDate(0); departureDate = this.isoDate(0); returnDate = this.isoDate(3);
  quickDestinations = [{ city: 'Flores', code: 'FRS' }, { city: 'Miami', code: 'MIA' }, { city: 'San Salvador', code: 'SAL' }, { city: 'Mexico', code: 'MEX' }, { city: 'Nueva York', code: 'JFK' }, { city: 'Bogota', code: 'BOG' }, { city: 'Cancun', code: 'CUN' }, { city: 'Madrid', code: 'MAD' }];
  destinationCards = [
    { city: 'Flores', code: 'FRS', copy: 'Mundo Maya y escapadas nacionales.', image: 'https://images.unsplash.com/photo-1566310095519-1d8358361b2d?auto=format&fit=crop&w=900&q=80' },
    { city: 'Miami', code: 'MIA', copy: 'Conexiones, playa y compras.', image: 'https://images.unsplash.com/photo-1506966953602-c20cc11f75e3?auto=format&fit=crop&w=900&q=80' },
    { city: 'Cancun', code: 'CUN', copy: 'Caribe con salidas semanales.', image: 'https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=900&q=80' },
    { city: 'Madrid', code: 'MAD', copy: 'Puerta a Europa desde Guatemala.', image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=900&q=80' }
  ];
  ngOnInit() { this.api.airports().subscribe(airports => { this.airports.set(airports); this.syncAirportText(); this.load(false); }); }
  load(scrollToResults = true) { this.searchError.set(''); const origin = this.resolveAirportCode('origin'); const destination = this.resolveAirportCode('destination'); if (!origin) { this.searchError.set('Selecciona un aeropuerto de origen desde la lista.'); return; } if (this.destinationText.trim() && !destination) { this.searchError.set('Selecciona un aeropuerto de destino desde la lista.'); return; } this.origin = origin; this.destination = destination; this.activePicker = ''; this.syncAirportText(); const from = this.departureDate ? `${this.departureDate}T00:00:00` : undefined; this.api.flights(origin, destination || undefined, from).subscribe(flights => { this.flights.set(flights); this.lastSearch.set(this.searchLabel(origin, destination)); if (scrollToResults) setTimeout(() => document.getElementById('flight-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }); }
  swapAirports() { const origin = this.origin; const originText = this.originText; this.origin = this.destination; this.originText = this.destinationText; this.destination = origin; this.destinationText = originText; }
  pickDestination(code: string) { this.origin = 'GUA'; this.destination = code; this.syncAirportText(); this.load(); }
  setOrigin(code: string) { this.origin = code; this.destination = ''; this.destinationText = ''; this.syncAirportText(); this.load(); }
  pickAirport(target: 'origin' | 'destination', airport: Airport) { if (target === 'origin') { this.origin = airport.iataCode; this.originText = this.airportLabel(airport); } else { this.destination = airport.iataCode; this.destinationText = this.airportLabel(airport); } this.activePicker = ''; }
  onAirportInput(target: 'origin' | 'destination') { if (target === 'origin') this.origin = this.codeFromText(this.originText); else this.destination = this.codeFromText(this.destinationText); }
  filteredAirports(query: string) { const needle = this.clean(query); return this.airports().filter(a => `${a.city} ${a.country} ${a.name} ${a.iataCode}`.toUpperCase().includes(needle)).slice(0, 8); }
  destinationBackground(image: string) { return `linear-gradient(180deg, rgba(0,0,0,.05), rgba(0,0,0,.68)), url(${image})`; }
  private resolveAirportCode(target: 'origin' | 'destination') { const currentCode = target === 'origin' ? this.origin : this.destination; const currentText = target === 'origin' ? this.originText : this.destinationText; if (!currentText.trim() && target === 'destination') return ''; const selected = this.airports().find(a => a.iataCode === currentCode); if (selected && this.airportLabel(selected) === currentText) return selected.iataCode; return this.codeFromText(currentText); }
  private searchLabel(origin: string, destination: string) { const o = this.airports().find(a => a.iataCode === origin); const d = this.airports().find(a => a.iataCode === destination); if (o && d) return `${o.city} a ${d.city}`; if (o) return `Salidas proximas desde ${o.city}`; return 'Vuelos disponibles'; }
  private clean(value: string) { return value.trim().toUpperCase(); }
  private codeFromText(value: string) { const cleaned = this.clean(value); const exact = this.airports().find(a => a.iataCode === cleaned || this.clean(this.airportLabel(a)) === cleaned); return exact ? exact.iataCode : ''; }
  private syncAirportText() { const o = this.airports().find(a => a.iataCode === this.origin); const d = this.airports().find(a => a.iataCode === this.destination); this.originText = o ? this.airportLabel(o) : this.originText; this.destinationText = d ? this.airportLabel(d) : this.destinationText; }
  private airportLabel(airport: Airport) { return `${airport.city} (${airport.iataCode})`; }
  private isoDate(offsetDays: number) { const date = new Date(); date.setDate(date.getDate() + offsetDays); return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}-${`${date.getDate()}`.padStart(2, '0')}`; }
}
