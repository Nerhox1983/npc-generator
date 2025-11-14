import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-animation-preview', // <-- CORRECCIÓN: Se quita el ".component"
  standalone: true, // <-- AÑADIDO: Se declara como componente standalone
  imports: [CommonModule],
  templateUrl: './animation-preview.component.html',
  styleUrl: './animation-preview.component.scss',
})
export class AnimationPreviewComponent {

}
