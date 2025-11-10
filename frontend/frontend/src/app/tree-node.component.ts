import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryNode } from './models/category-node.model';

@Component({
  selector: 'app-tree-node',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tree-node.component.html',
  styleUrls: ['./tree-node.component.scss']
})
export class TreeNodeComponent {
  @Input() node!: CategoryNode;
  public isExpanded = true;

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }
}