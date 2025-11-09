import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CharacterConfigService } from './services/character-config.service';
import { Layer, Option } from './models/character-config';  

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent {
  title = 'Generador de Personajes';

  // 1. Creamos una propiedad para almacenar las capas que vienen de la API.
  public layers: Layer[] = [];
  public options: { [layerName: string]: Option[] } = {};

  // 2. Inyectamos nuestro servicio en el constructor. Angular se encarga de crearlo y pasárnoslo.
  constructor(private characterConfigService: CharacterConfigService) {}

  // 3. Usamos el hook ngOnInit para hacer la llamada a la API cuando el componente está listo.
  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe(config => {
      console.log('¡Configuración recibida en el componente!', config);
      this.layers = config.layers;
      this.options = config.options; // 4. Asignamos también las opciones.
    });
  }
}
/*import { Component, OnInit } from '@angular/core';
  // ngOnInit es un método que se ejecuta una vez que el componente está listo
  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe(config => {
      console.log('¡Configuración recibida desde el backend!', config);
    });
  }
}*/
