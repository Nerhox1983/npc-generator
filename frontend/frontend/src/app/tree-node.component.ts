import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryNode, Option } from './models/category-node.model';

@Component({
  selector: 'app-tree-node',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tree-node.component.html',
  styleUrls: ['./tree-node.component.scss']
})
export class TreeNodeComponent {
  @Input() node!: CategoryNode;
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
}