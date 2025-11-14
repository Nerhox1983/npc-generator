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

  // El hook ngOnChanges se dispara cada vez que un @Input cambia.
  ngOnChanges(changes: SimpleChanges): void {
    // Si el estado del personaje cambia, recalculamos las capas ordenadas por z-index.
    if (changes['characterState']) {
      this.updateSortedLayers();
    }
  }

  private updateSortedLayers(): void {
    if (this.characterState) {
      this.sortedLayers = Object.values(this.characterState).sort((a, b) => a.zIndex - b.zIndex);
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
    const cleanPath = baseFile.replace(/\/idle\/|\/walk\/|\/run\/|\/sleep\//, '/');
    // Insertamos la carpeta del movimiento seleccionado
    const finalPath = cleanPath.replace('/assets/character/', `/assets/character/${this.movementType.toLowerCase()}/`);
    
    return `${this.baseAssetUrl}${finalPath}`;
  }
}
