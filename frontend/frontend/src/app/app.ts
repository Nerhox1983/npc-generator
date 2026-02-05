import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CharacterConfigService } from './services/character-config.service';
import { AnimationConfig } from './models/animation-config.model';
import { TreeNodeComponent } from './tree-node.component';
import { ComboBoxComponent } from './combo-box.component';
import { CategoryNode, Option } from './models/category-node.model';
import { AnimationPreviewComponent } from './animation-preview.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TreeNodeComponent, ComboBoxComponent, AnimationPreviewComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent implements OnInit {
  public categoryTree: CategoryNode[] = [];
  public characterState: { [layer: string]: { option: Option, zIndex: number } } = {};
  public movementTypes: string[] = ['Idle', 'Walk', 'Run', 'Sleep', 'Carry', 'Slash'];
  public selectedMovementType: string = 'Idle';
  public baseAssetUrl = 'http://localhost:3000';
  private indexedOptions: Map<string, { node: CategoryNode, option: Option }> = new Map();

  constructor(private characterConfigService: CharacterConfigService) {}

  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe((treeData: CategoryNode[]) => {
      this.categoryTree = treeData;
      this.buildOptionIndex(this.categoryTree);
    });
  }

  // --- GETTER CRÍTICO: Aplana las capas para el HTML y la Descarga ---
  get selectedLayers() {
    const layers: any[] = [];
    if (!this.characterState) return layers;

    Object.keys(this.characterState).forEach(key => {
      const item = this.characterState[key];
      if (!item?.option) return;

      // Si tiene múltiples archivos (Peinado Carrot)
      if (item.option.files && Array.isArray(item.option.files)) {
        item.option.files.forEach((sub: any) => {
          layers.push({
            file: sub.url,
            zIndex: (item.zIndex || 0) + (sub.zOffset || 0)
          });
        });
      } 
      // Si es un archivo único
      else if (item.option.file) {
        layers.push({
          file: item.option.file,
          zIndex: item.zIndex || 0
        });
      }
    });

    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  // --- LÓGICA DE RUTAS: A prueba de errores ---
  getLayerSrc(layer: any): string {
    const path = layer?.file || '';
    if (!path || typeof path !== 'string') return '';

    const movement = (this.selectedMovementType || 'Idle').toLowerCase();
    
    // Limpieza de ruta e inyección de movimiento
    const finalPath = path.replace(/\/(idle|walk|run|sleep|carry|slash)\//gi, '/')
                          .replace('/assets/character', `/assets/character/${movement}`);
    
    return `${this.baseAssetUrl}${finalPath}`;
  }

  onOptionSelected(selection: { layer: string, option: Option, zIndex: number }) {
    if (this.characterState[selection.layer]?.option.id === selection.option.id) return;

    let newState = { ...this.characterState };
    newState[selection.layer] = { option: selection.option, zIndex: selection.zIndex };

    // Sincronización (ej: cuerpo -> cabeza)
    const syncRule = selection.option.syncWith;
    if (syncRule) {
      const found = this.findOptionById(syncRule.optionId);
      if (found.node && found.option) {
        newState[syncRule.layer] = { option: found.option, zIndex: found.node.zIndex || 0 };
      }
    }
    this.characterState = newState;
  }

  public findOptionById = (optionId: string) => {
    return this.indexedOptions.get(optionId) || { node: null, option: null };
  }

  private buildOptionIndex(nodes: CategoryNode[]): void {
    const traverse = (currentNodes: CategoryNode[]) => {
      for (const node of currentNodes) {
        if (node.options) {
          for (const option of node.options) {
            this.indexedOptions.set(option.id, { node, option });
          }
        }
        if (node.children) traverse(node.children);
      }
    };
    traverse(nodes);
  }

  onMovementTypeChange(newMovement: string) {
    this.selectedMovementType = newMovement;
  }

  async downloadSpriteSheet() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const movement = this.selectedMovementType.toLowerCase();
    
    if (['walk', 'carry'].includes(movement)) {
      canvas.width = 576; // 9 frames * 64
    } else if (movement === 'slash') {
      canvas.width = 384; // 6 frames * 64
    } else {
      canvas.width = 128; // Default (Idle/Sleep)
    }
    canvas.height = 256;

    for (const layer of this.selectedLayers) {
      const src = this.getLayerSrc(layer);
      if (!src) continue;
      try {
        const img = await this.loadImage(src);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      } catch (e) { console.error(e); }
    }

    const link = document.createElement('a');
    link.download = `sprite_${movement}.png`;
    link.href = canvas.toDataURL();
    link.click();
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }
}