import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Importamos la interfaz para tener un tipado fuerte.
// La ruta relativa se basa en la estructura de tu proyecto.
// Si los modelos están en otra parte (ej: dentro de 'frontend/src/app/models'),
// deberás ajustar esta ruta.
import { CharacterConfig } from '../../../../../backend/character-config';

@Injectable({
  providedIn: 'root'
})
export class CharacterConfigService {

  // URL del endpoint de tu backend que sirve la configuración.
  // ¡Asegúrate de que esta URL sea la correcta!
  private configUrl = '/api/character-config'; // Ejemplo: podría ser 'http://localhost:3000/config'

  constructor(private http: HttpClient) { }

  /** Obtiene la configuración de personajes desde el servidor */
  getConfig(): Observable<CharacterConfig> {
    return this.http.get<CharacterConfig>(this.configUrl);
  }
}