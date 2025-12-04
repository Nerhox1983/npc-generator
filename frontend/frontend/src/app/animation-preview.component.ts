import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Option } from './models/category-node.model';

@Component({
  selector: 'app-animation-preview', // <-- CORRECCIÓN: Se quita el ".component"
  standalone: true, // <-- AÑADIDO: Se declara como componente standalone
  imports: [CommonModule],
  templateUrl: './animation-preview.component.html',
  styleUrls: ['./animation-preview.component.scss'],
})
export class AnimationPreviewComponent implements OnChanges {
  // Entradas de datos desde el componente padre
  @Input() characterState: { [layer: string]: { option: Option, zIndex: number } } = {};
  @Input() movementType: string = 'Idle';
  @Input() baseAssetUrl: string = '';

  // Propiedades para la animación
  public directions = ['back', 'left', 'front', 'right']; // Corresponde a las filas 0, 1, 2, 3
  public sortedLayers: { option: Option, zIndex: number }[] = [];
  
  // Propiedades para controlar la animación dinámicamente
  public animationFrames: number = 2; // Por defecto para 'Idle'
  public animationTotalWidth: number = 128; // Ancho para 'Idle' (2 frames * 64px)

  // El hook ngOnChanges se dispara cada vez que un @Input cambia.
  ngOnChanges(changes: SimpleChanges): void {
    // Si el estado del personaje cambia, recalculamos las capas ordenadas por z-index.
    if (changes['characterState']) {
      this.updateSortedLayers();
    }

    // Si el tipo de movimiento cambia, ajustamos las propiedades de la animación.
    if (changes['movementType']) {
      this.updateAnimationProperties();
    }
  }

  private updateSortedLayers(): void {
    if (this.characterState) {
      this.sortedLayers = Object.values(this.characterState).sort((a, b) => a.zIndex - b.zIndex);
    }
  }

  private updateAnimationProperties(): void {
    const frameWidth = 64; // Ancho de un solo frame
    switch (this.movementType.toLowerCase()) {
      case 'walk':
        this.animationFrames = 9;
        this.animationTotalWidth = frameWidth * 9; // 576px
        break;
      default: // 'idle' y cualquier otro caso
        this.animationFrames = 2;
        this.animationTotalWidth = frameWidth * 2; // 128px
        break;
    }
  }

  /**
   * Construye la URL de la imagen de la hoja de sprites para una capa específica.
   * Es similar al `getLayerSrc` del componente padre.
   */
  getSpriteSheetSrc(layer: { option: Option }): string {
    if (!layer || !layer.option) return '';

    // Ruta base del archivo, ej: /assets/character/body/male_body_light.png
    const baseFile = layer.option.file;
    // Limpiamos cualquier carpeta de movimiento para evitar duplicados
    // Usamos una expresión regular global (g) para asegurarnos de que si la ruta base
    // tuviera '/character/idle/character/idle/...' (un caso raro pero posible), se limpie correctamente.
    const cleanPath = baseFile.replace(/\/idle\/|\/walk\/|\/run\/|\/sleep\//g, '/');
    
    // Ahora, insertamos la carpeta del movimiento seleccionado de forma segura.
    const finalPath = cleanPath.replace('/assets/character/', `/assets/character/${this.movementType.toLowerCase()}/`);
    
    return `${this.baseAssetUrl}${finalPath}`;
  }
}
