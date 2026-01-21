import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryNode, Option } from './models/category-node.model';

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
  // Le pasamos la función de búsqueda desde el padre para que pueda resolver las sincronizaciones.
  @Input() findOptionById: (optionId: string) => { node: CategoryNode | null, option: Option | null } = () => ({ node: null, option: null });


  // Propiedades para la animación
  public directions = ['back', 'left', 'front', 'right']; // Corresponde a las filas 0, 1, 2, 3
  public sortedLayers: { option: Option, zIndex: number }[] = [];
  
  // Propiedades para controlar la animación dinámicamente
  public animationFrames: number = 2; // Por defecto para 'Idle'
  public animationTotalWidth: number = 128; // Ancho para 'Idle' (2 frames * 64px)
  public animationDuration: number = 1; // Duración en segundos. Por defecto para 'Idle' (2 frames * 0.5s/frame)

  // El hook ngOnChanges se dispara cada vez que un @Input cambia.
  ngOnChanges(changes: SimpleChanges): void {
    // Si el estado del personaje o el tipo de movimiento cambian, recalculamos las capas.
    // Esto es clave porque la cabeza depende del cuerpo, y el cuerpo puede cambiar.
    if (changes['characterState'] || changes['movementType']) {
      this.updateSortedLayers();
    }

    // Si el tipo de movimiento cambia, ajustamos las propiedades de la animación.
    if (changes['movementType']) {
      this.updateAnimationProperties();
    }
  }

  private updateSortedLayers(): void {
    if (!this.characterState) return;

    let currentState = { ...this.characterState };

    // --- LÓGICA DE SINCRONIZACIÓN REPLICADA AQUÍ ---
    // Si hay un cuerpo seleccionado, verificamos si necesita sincronizar la cabeza.
    const bodyLayer = currentState['body'];
    if (bodyLayer && bodyLayer.option.syncWith) {
      const syncRule = bodyLayer.option.syncWith;
      // Usamos la función que nos pasó el componente padre para encontrar la cabeza correcta.
      const { node, option } = this.findOptionById(syncRule.optionId);
      if (node && option) {
        // Actualizamos la cabeza en nuestro estado local.
        currentState[syncRule.layer] = { option, zIndex: node.zIndex! };
      }
    }
    // --- FIN DE LA LÓGICA DE SINCRONIZACIÓN ---

    // Ahora que el estado local (incluyendo la cabeza correcta) está completo,
    // lo convertimos en un array y lo ordenamos por zIndex para renderizar.
    if (currentState) {
      this.sortedLayers = Object.values(currentState).sort((a, b) => a.zIndex - b.zIndex);
    }
  }

  private updateAnimationProperties(): void {
    const frameWidth = 64; // Ancho de un solo frame
    const timePerFrame = 0.5; // Segundos por fotograma. ¡Ajusta este valor para cambiar la velocidad de TODAS las animaciones!

    switch (this.movementType.toLowerCase()) {
      case 'walk':
      case 'carry':
        this.animationFrames = 9;
        this.animationTotalWidth = frameWidth * 9; // 576px
        this.animationDuration = this.animationFrames * timePerFrame; // 9 * 0.5 = 4.5s
        break;
      default: // 'idle' y cualquier otro caso
        this.animationFrames = 2;
        this.animationTotalWidth = frameWidth * 2; // 128px
        this.animationDuration = this.animationFrames * timePerFrame; // 2 * 0.5 = 1s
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
    const cleanPath = baseFile.replace(/\/(idle|walk|run|sleep|carry)\//gi, '/');
    
    // Ahora, insertamos la carpeta del movimiento seleccionado de forma segura.
    const finalPath = cleanPath.replace('/assets/character', `/assets/character/${this.movementType.toLowerCase()}`);
    
    return `${this.baseAssetUrl}${finalPath}`;
  }
}
