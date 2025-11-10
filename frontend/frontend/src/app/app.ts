import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CharacterConfigService } from './services/character-config.service';
// Importamos el nuevo componente de árbol y el nuevo modelo de datos
import { TreeNodeComponent } from './tree-node.component';
import { CategoryNode } from './models/category-node.model';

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

  constructor(private characterConfigService: CharacterConfigService) {}

  ngOnInit(): void {
    this.characterConfigService.getConfig().subscribe((treeData: CategoryNode[]) => {
      this.categoryTree = treeData;
    });
  }
}
