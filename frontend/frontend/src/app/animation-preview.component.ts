import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

// Definición de interfaces para evitar warnings de VSCode
export interface SubLayer {
  url: string;
  zOffset: number;
}

export interface Option {
  id: string;
  name: string;
  image: string;
  file?: string;
  files?: SubLayer[];
}

@Component({
  selector: 'app-animation-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './animation-preview.component.html',
  styleUrls: ['./animation-preview.component.scss']
})
export class AnimationPreviewComponent implements OnChanges {
  @Input() characterState: any = {};
  @Input() movementType: string = 'idle';
  @Input() baseAssetUrl: string = '';

  // Propiedades para la animación
  sortedLayers: any[] = [];
  animationFrames: number = 2;
  animationTotalWidth: number = 128;
  animationDuration: number = 1;
  directions: string[] = ['back', 'left', 'front', 'right'];
  private readonly SECONDS_PER_FRAME = 0.25; // 4 FPS (Más lento)

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['characterState'] || changes['movementType']) {
      this.updateAnimationProperties();
      this.updateSortedLayers();
    }
  }

  /**
   * Calcula las propiedades de la animación según el tipo de movimiento
   * Basado en: IDLE (2 frames), WALK/CARRY (9 frames)
   */
  private updateAnimationProperties(): void {
    const movement = this.movementType?.toLowerCase() || 'idle';
    
    if (movement === 'idle' || movement === 'sleep') {
      this.animationFrames = 2;
    } else if (movement === 'walk' || movement === 'carry') {
      this.animationFrames = 9;
    } else if (movement === 'slash') {
      this.animationFrames = 6;
    } else {
      this.animationFrames = 1;
    }

    // Cada frame mide 64px de ancho
    this.animationTotalWidth = this.animationFrames * 64;
    // Duración sugerida: 0.125s por frame
    this.animationDuration = this.animationFrames * this.SECONDS_PER_FRAME;
  }

  /**
   * Procesa el estado del personaje para generar el array de capas final
   * Maneja el caso especial de peinados con múltiples archivos (files[])
   */
  private updateSortedLayers(): void {
    if (!this.characterState) return;
    const processedLayers: any[] = [];
    
    Object.keys(this.characterState).forEach(key => {
      const layer = this.characterState[key];
      if (!layer || !layer.option) return;

      const option = layer.option as Option;

      // CASO A: El ítem tiene múltiples archivos (como el peinado rojizo)
      if (option.files && Array.isArray(option.files)) {
        option.files.forEach((sub: SubLayer) => {
          processedLayers.push({
            file: sub.url,
            zIndex: (layer.zIndex || 0) + (sub.zOffset || 0)
          });
        });
      } 
      // CASO B: El ítem tiene un solo archivo (cuerpo, ojos, etc.)
      else if (option.file) {
        processedLayers.push({
          file: option.file,
          zIndex: layer.zIndex || 0
        });
      }
    });

    // Ordenamos por zIndex para asegurar el apilamiento correcto
    this.sortedLayers = processedLayers.sort((a, b) => a.zIndex - b.zIndex);
    console.log('CAPAS PROCESADAS CON ÉXITO:', this.sortedLayers);
  }

  /**
   * Construye la URL final de la hoja de sprites inyectando el movimiento
   */
  getSpriteSheetSrc(layer: any): string {
    const path = layer?.file || '';
    if (!path) return '';
    
    const movement = this.movementType?.toLowerCase() || 'idle';
    
    // 1. Limpiamos cualquier carpeta de movimiento previa
    // 2. Inyectamos la carpeta del movimiento actual
    const cleanPath = path.replace(/\/(idle|walk|run|sleep|carry|sleep|slash)\//gi, '/')
                          .replace('/assets/character', `/assets/character/${movement}`);
    
    return `${this.baseAssetUrl}${cleanPath}`;
  }
}