import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CharacterConfigService } from './services/character-config.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  title = 'NPC Generator';

  // Inyectamos nuestro servicio en el constructor
  constructor(private characterConfigService: CharacterConfigService) {}

  // ngOnInit es un método que se ejecuta una vez que el componente está listo
  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe(config => {
      console.log('¡Configuración recibida desde el backend!', config);
    });
  }
}
