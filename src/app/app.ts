import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { TarjetaCredito } from './components/tarjeta-credito/tarjeta-credito';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet,
    TarjetaCredito  
  ],
  templateUrl: './app.html',  
  styleUrls: ['./app.css']    
})
export class AppComponent {
  title = 'Sistema de Tarjetas de Crédito';
  currentDate: Date = new Date();
  currentYear: number = new Date().getFullYear();
  
  
  tarjetasCount = { total: 0, validas: 0, expiradas: 0 };

  
  actualizarContador(event: any) {
    if (event) {
      this.tarjetasCount = {
        total: event.total || 0,
        validas: event.validas || 0,
        expiradas: event.expiradas || 0
      };
    }
  }
}