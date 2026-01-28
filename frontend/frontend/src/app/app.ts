import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CharacterConfigService } from './services/character-config.service';
import { AnimationConfig } from './models/animation-config.model';
// Importamos el nuevo componente de árbol y el nuevo modelo de datos
import { TreeNodeComponent } from './tree-node.component';
import { ComboBoxComponent } from './combo-box.component'; // <-- 1. Importar el nuevo componente
import { CategoryNode, Option } from './models/category-node.model';
import { AnimationPreviewComponent } from './animation-preview.component'; // <-- 1. Importa el componente de animación

@Component({
  selector: 'app-root',
  standalone: true,
  // 2. Añadir ComboBoxComponent a los imports
  imports: [CommonModule,
    //RouterOutlet, 
    TreeNodeComponent, 
    ComboBoxComponent,
    AnimationPreviewComponent], // <-- 2. Añádelo aquí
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

  // Propiedades para el ComboBox de movimiento
  public movementTypes: string[] = ['Idle', 'Walk', 'Run', 'Sleep', 'Carry'];
  public selectedMovementType: string = 'Idle'; // Valor inicial

  // Mapa para las configuraciones de animación
  public animationConfigs: Map<string, AnimationConfig> = new Map([
    ['Idle',  { frames: 2, duration: '1s', frameWidth: 64 }],
    ['Walk',  { frames: 9, duration: '1s', frameWidth: 64 }],    
    ['Carry', { frames: 9, duration: '1s', frameWidth: 64 }],
    // Puedes añadir 'Run' y 'Sleep' aquí cuando tengas sus sprites
  ]);

  public currentAnimationConfig: AnimationConfig = this.animationConfigs.get('Idle')!;

  public baseAssetUrl = 'http://localhost:3000';

  // Nuevo mapa para indexar opciones por su ID para búsquedas rápidas
  private indexedOptions: Map<string, { node: CategoryNode, option: Option }> = new Map();

  constructor(private characterConfigService: CharacterConfigService) {}

  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe((treeData: CategoryNode[]) => {
      this.categoryTree = treeData;
      // Movemos la construcción del índice aquí, para asegurarnos de que se ejecute
      // DESPUÉS de que los datos del JSON hayan sido cargados en categoryTree.
      this.buildOptionIndex(this.categoryTree);
    });
  }

  // Este método se ejecutará cuando el TreeNodeComponent emita un evento.
  onOptionSelected(selection: { layer: string, option: Option, zIndex: number }) {
    // Si la opción ya está seleccionada, no hacemos nada para evitar bucles infinitos.
    if (this.characterState[selection.layer]?.option.id === selection.option.id) {
      return;
    }

    // Creamos una copia del estado actual para modificarla.
    let newState = { ...this.characterState };

    // 1. Añadimos la selección actual del usuario al nuevo estado.
    newState[selection.layer] = { option: selection.option, zIndex: selection.zIndex };

    // 2. Comprobamos si esta selección debe sincronizarse con otra.
    const syncRule = selection.option.syncWith;
    if (syncRule) {
      const { node, option } = this.findOptionById(syncRule.optionId);
      if (node && option) {
        // Añadimos la opción sincronizada directamente al nuevo estado.
        newState[syncRule.layer] = { option, zIndex: node.zIndex! };
      }
    }

    // 3. Lógica de limpieza: Si el cambio fue en el cuerpo, validamos las prendas dependientes.
    if (selection.layer === 'body') {
      for (const layerKey in newState) {
        // No validamos el cuerpo, la cabeza (ya sincronizada) ni los ojos.
        if (layerKey === 'body' || layerKey === 'head' || layerKey === 'eyes') continue;

        const { node } = this.findOptionById(newState[layerKey].option.id);
        if (node?.dependsOn && !selection.option.id.startsWith(node.dependsOn.optionIdPrefix)) {
          delete newState[layerKey];
        }
      }
    }

    // 4. Asignamos el nuevo estado. Al ser un objeto nuevo, Angular detectará el cambio.
    this.characterState = newState;
    console.log('Estado del personaje actualizado:', this.characterState);
  }

  // Función auxiliar para buscar un nodo y una opción por el ID de la opción.
  // Ahora utiliza el índice para una búsqueda O(1) en promedio.
  public findOptionById = (optionId: string): { node: CategoryNode | null, option: Option | null } => {
    const found = this.indexedOptions.get(optionId);
    return found ? found : { node: null, option: null };
  }

  // Nuevo método para construir el índice de opciones
  private buildOptionIndex(nodes: CategoryNode[]): void {
    this.indexedOptions.clear(); // Limpiar el índice antes de reconstruirlo
    const traverse = (currentNodes: CategoryNode[]) => {
      for (const node of currentNodes) {
        if (node.options) {
          for (const option of node.options) {
            this.indexedOptions.set(option.id, { node, option });
          }
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    };
    traverse(nodes);
  }

  // Implementación del método para manejar el cambio de movimiento
  onMovementTypeChange(newMovement: string) {
    //console.log(`El tipo de movimiento ha cambiado a: ${newMovement}`);
    this.selectedMovementType = newMovement;
    this.currentAnimationConfig = this.animationConfigs.get(newMovement) || this.animationConfigs.get('Idle')!;
    // No es necesario hacer más nada aquí. El cambio en `selectedMovementType`
    // será detectado por Angular, y los `[src]` de las imágenes en el HTML
    // se actualizarán automáticamente gracias al método `getLayerSrc`.
  }

  // Nuevo método para construir la URL de la imagen dinámicamente
  /*getLayerSrc(layer: { option: Option }): string {
    // Esta es la ruta base, sin movimiento. Ej: /assets/character/body/male_body_light.png
    const baseFile = layer.option.file;

    // Eliminamos cualquier posible carpeta de movimiento que ya exista en la ruta para evitar duplicados.    
    const cleanPath = baseFile.replace(/\/(idle|walk|run|sleep|carry)\//gi, '/');

    // Ahora, insertamos la carpeta del movimiento seleccionado.
    const basePath = cleanPath.replace('/assets/character', `/assets/character/${this.selectedMovementType.toLowerCase()}`);
    console.log(`Buscando hoja de sprites en: ${basePath}`);
    return `${this.baseAssetUrl}${basePath}`;
    
  }*/
// En app.ts - Línea 141 aprox.
getLayerSrc(layer: any): string {
  if (!layer) return '';

  // Intentamos obtener el archivo del nuevo formato (layer.file) 
  // o del antiguo (layer.option.file)
  const baseFile = layer.file || (layer.option ? layer.option.file : null);

  // Si no hay archivo, retornamos vacío para evitar el error de '.replace'
  if (!baseFile) return '';

  const cleanPath = baseFile.replace(/\/(idle|walk|run|sleep|carry)\//gi, '/');
  const basePath = cleanPath.replace('/assets/character', `/assets/character/${this.selectedMovementType.toLowerCase()}`);
  
  console.log(`Buscando hoja de sprites en: ${basePath}`);
  return `${this.baseAssetUrl}${basePath}`;
}
    
  // Asegurarse de que el índice se construya después de que `categoryTree` tenga datos.
  // Esto se hace en ngOnInit, pero si `categoryTree` se actualiza dinámicamente,
  // deberías llamar a `buildOptionIndex` cada vez que `categoryTree` cambie.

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

  // 1. Definir dimensiones según el tipo de movimiento seleccionado
  // Agrupamos los movimientos que usan el formato de 9 columnas x 4 filas
  const movement = this.selectedMovementType.toLowerCase();
  const largeGridMovements = ['walk', 'carry'];
  const isLargeGrid = largeGridMovements.includes(movement);

  // Dimensiones basadas en tus especificaciones: 576x256 o 128x256
  const canvasWidth = isLargeGrid ? 576 : 128;
  const canvasHeight = 256;

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  // 2. Ordenar las capas por zIndex para mantener la jerarquía visual
  const sortedLayers = this.selectedLayers.sort((a, b) => a.zIndex - b.zIndex);

  // 3. Helper para cargar imágenes de forma asíncrona con soporte CORS
  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous'; // Crucial para evitar errores de seguridad al exportar el canvas
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(`Error cargando imagen en ${src}`);
      img.src = src;
    });
  };

  console.log(`Generando descarga para movimiento: ${this.selectedMovementType} (${canvasWidth}x${canvasHeight})`);

  // 4. Dibujar capas de forma secuencial (para respetar el orden Z)
  for (const layer of sortedLayers) {
    const imageUrl = this.getLayerSrc(layer);
    try {
      const image = await loadImage(imageUrl);
      // Dibujamos la imagen ocupando el total del canvas configurado
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    } catch (error) {
      console.error(error);
      // Decidimos continuar con la siguiente capa si una falla
    }
  }

  // 5. Proceso de exportación y descarga
  const fileName = `personaje_${this.selectedMovementType.toLowerCase()}_${Date.now()}.png`;
  const link = document.createElement('a');
  link.download = fileName;
  link.href = canvas.toDataURL('image/png');
  
  // Simular click para disparar la descarga y limpiar
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
}
