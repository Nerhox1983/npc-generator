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
}
