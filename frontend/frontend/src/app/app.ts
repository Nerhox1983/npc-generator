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
  onOptionSelected(selection: { layer: string, option: Option, zIndex: number }, isSyncCall = false) {
    // Si la opción ya está seleccionada, no hacemos nada para evitar bucles infinitos.
    if (!isSyncCall && this.characterState[selection.layer]?.option.id === selection.option.id) {
      return;
    }

    let newState = { ...this.characterState };
    newState[selection.layer] = { option: selection.option, zIndex: selection.zIndex };

    // Comprobamos si esta selección debe sincronizarse con otra.
    const syncRule = selection.option.syncWith;
    // Solo ejecutamos la sincronización si no es una llamada de sincronización recursiva.
    if (syncRule && !isSyncCall) {
      const { node, option } = this.findOptionById(syncRule.optionId);
      if (node && option) {
        // En lugar de modificar directamente, llamamos recursivamente a la función
        // para que la lógica de limpieza también se pueda aplicar si es necesario.
        // Esto es más robusto, aunque en este caso no causa un bucle.
        this.onOptionSelected({ layer: syncRule.layer, option, zIndex: node.zIndex! }, true);
        // Recargamos el estado después de la llamada recursiva
        newState = { ...this.characterState };
        newState[selection.layer] = { option: selection.option, zIndex: selection.zIndex };
      }
    }

    // --- INICIO DE LA NUEVA LÓGICA DE LIMPIEZA ---
    // Si el cambio fue en el cuerpo, validamos todas las demás prendas.
    if (selection.layer === 'body') {
      for (const layerKey in newState) {
        // No validamos el cuerpo en sí mismo, ni los ojos (que queremos conservar).
        if (layerKey === 'body' || layerKey === 'eyes') continue;

        const { node } = this.findOptionById(newState[layerKey].option.id);
        // Si la prenda tiene una dependencia y esta no se cumple con el nuevo cuerpo, la eliminamos.
        if (node?.dependsOn && !newState[layerKey].option.id.startsWith(node.dependsOn.optionIdPrefix)) {
           delete newState[layerKey];
        }
      }
    }
    // --- FIN DE LA NUEVA LÓGICA DE LIMPIEZA ---

    // Forzamos la creación de un nuevo objeto para que la detección de cambios de Angular funcione.
    this.characterState = newState;
    console.log('Estado del personaje actualizado:', this.characterState);
  }

  // Función auxiliar para buscar un nodo y una opción por el ID de la opción en todo el árbol.
  private findOptionById(optionId: string): { node: CategoryNode | null, option: Option | null } {
    const findRecursive = (nodes: CategoryNode[]): { node: CategoryNode | null, option: Option | null } => {
      for (const node of nodes) {
        const foundOption = node.options?.find(opt => opt.id === optionId);
        if (foundOption) return { node, option: foundOption };
        if (node.children) {
          const result = findRecursive(node.children);
          if (result.node) return result;
        }
      }
      return { node: null, option: null };
    };
    return findRecursive(this.categoryTree);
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
    const spriteWidth = 64;
    const spriteHeight = 64;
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
