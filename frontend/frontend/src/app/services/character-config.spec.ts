import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
//import { CharacterConfig } from '../models/character-config';

@Injectable({
  providedIn: 'root'
})
export class CharacterConfigService {
  private configUrl = 'http://localhost:3000/api/config'; // <-- La URL de nuestro backend

  constructor(private http: HttpClient) { }

  /** Obtiene la configuración de los assets desde el servidor */
  getConfig(): Observable<Character-config> {
    return this.http.get<CharacterConfig>(this.configUrl);
  }
}
