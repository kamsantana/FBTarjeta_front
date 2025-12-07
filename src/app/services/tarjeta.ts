import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TarjetaService {
  private myApiUrl = 'api/tarjeta/';

  constructor(private http: HttpClient) { }

  getListTarjetas(): Observable<any[]> {
    return this.http.get<any[]>(this.myApiUrl);
  }

  deleteTarjeta(id: number): Observable<any> {
    return this.http.delete(`${this.myApiUrl}${id}`);
  }

  saveTarjeta(tarjeta: any): Observable<any> {
    return this.http.post(this.myApiUrl, tarjeta);
  }

  updateTarjeta(id: number, tarjeta: any): Observable<any> {
    return this.http.put(`${this.myApiUrl}${id}`, tarjeta);
  }
}