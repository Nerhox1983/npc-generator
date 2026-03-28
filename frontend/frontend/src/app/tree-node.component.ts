import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryNode, Option } from './models/category-node.model'; // Asegúrate de que CategoryNode tenga la propiedad opcional dependsOn

@Component({
  selector: 'app-tree-node',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tree-node.component.html',
  styleUrls: ['./tree-node.component.scss']
})
export class TreeNodeComponent {
  @Input() node!: CategoryNode;
  // Recibimos el estado actual del personaje desde el componente padre.
  @Input() characterState: { [layer: string]: { option: Option, zIndex: number } } = {};
  // Creamos un emisor de eventos. El padre podrá escuchar los eventos 'optionSelected'.
  @Output() optionSelected = new EventEmitter<{ layer: string, option: Option, zIndex: number }>();

  public isExpanded = true;

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }

  // Este método se llamará cuando el usuario haga clic en un radio button.
  onSelectionChange(selectedOption: Option) {
    // Emitimos un objeto con la capa de renderizado, la opción completa y el zIndex del nodo.
    this.optionSelected.emit({ layer: this.node.renderLayer!, option: selectedOption, zIndex: this.node.zIndex! });
  }

  // Getter para determinar si este nodo debe ser visible.
  get isVisible(): boolean {
    const dependency = this.node.dependsOn;
    // Si el nodo no tiene dependencias, siempre es visible.
    if (!dependency) {
      console.log(`[TreeNodeComponent] Node "${this.node.name}" (ID: ${this.node.id}) has no dependency, isVisible: true`);
      return true;
    }

    // Si tiene una dependencia, comprobamos si se cumple.
    const selectedLayerOption = this.characterState[dependency.layer];
    const isDependencyMet = selectedLayerOption && selectedLayerOption.option.id.startsWith(dependency.optionIdPrefix);
    console.log(`[TreeNodeComponent] Node "${this.node.name}" (ID: ${this.node.id}) depends on layer: "${dependency.layer}", prefix: "${dependency.optionIdPrefix}". Current selected in layer "${dependency.layer}": ${selectedLayerOption?.option?.id || 'none'}. isVisible: ${isDependencyMet}`);
    return isDependencyMet;
  }
}