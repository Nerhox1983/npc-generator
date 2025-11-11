import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CharacterConfigService } from './services/character-config.service';
// Importamos el nuevo componente de árbol y el nuevo modelo de datos
import { TreeNodeComponent } from './tree-node.component';
import { CategoryNode, Option } from './models/category-node.model';

@Component({
  selector: 'app-root',
  standalone: true,
  // Añadimos TreeNodeComponent a los imports
  imports: [CommonModule, RouterOutlet, TreeNodeComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent implements OnInit {
  title = 'Generador de Personajes';

  // Propiedad para almacenar la estructura de árbol completa
  public categoryTree: CategoryNode[] = [];
  
  // Objeto para mantener el estado de las selecciones. La clave es el 'renderLayer'.
  // Ahora el valor será un objeto que contiene la opción y su zIndex.
  public characterState: { [layer: string]: { option: Option, zIndex: number } } = {};

  constructor(private characterConfigService: CharacterConfigService) {}

  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe((treeData: CategoryNode[]) => {
      this.categoryTree = treeData;
    });
  }

  // Este método se ejecutará cuando el TreeNodeComponent emita un evento.
  onOptionSelected(selection: { layer: string, option: Option, zIndex: number }) {
    this.characterState[selection.layer] = { option: selection.option, zIndex: selection.zIndex };
    // Forzamos la creación de un nuevo objeto para que la detección de cambios de Angular funcione.
    this.characterState = { ...this.characterState };
    console.log('Estado del personaje actualizado:', this.characterState);
  }

  // Helper para obtener las capas seleccionadas como un array para el *ngFor
  get selectedLayers() {
    return Object.values(this.characterState);
  }

  // 2. Creamos la función de descarga, que será asíncrona para poder esperar a que las imágenes se carguen.
  async downloadSpriteSheet() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      console.error('No se pudo obtener el contexto del canvas.');
      return;
    }

    // Definimos el tamaño del canvas (debe coincidir con el tamaño de tus sprites)
    const spriteWidth = 256;
    const spriteHeight = 256;
    canvas.width = spriteWidth;
    canvas.height = spriteHeight;

    // 3. Ordenamos las capas por zIndex para dibujarlas en el orden correcto (cuerpo primero, luego ropa, etc.)
    const sortedLayers = this.selectedLayers.sort((a, b) => a.zIndex - b.zIndex);

    // 4. Creamos una función para cargar una imagen, que devuelve una Promesa
    const loadImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous'; // Necesario si las imágenes vienen de otro dominio
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    };

    // 5. Dibujamos cada capa en el canvas, una por una
    for (const layer of sortedLayers) {
      const imageUrl = `http://localhost:3000${layer.option.file}`;
      try {
        const image = await loadImage(imageUrl);
        ctx.drawImage(image, 0, 0, spriteWidth, spriteHeight);
      } catch (error) {
        console.error(`Error al cargar la capa: ${imageUrl}`, error);
      }
    }

    // 6. Creamos un enlace temporal para descargar la imagen del canvas
    const link = document.createElement('a');
    link.download = 'mi-personaje.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}
