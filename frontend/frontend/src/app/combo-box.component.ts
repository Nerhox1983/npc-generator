import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'combo-box',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './combo-box.component.html',
  styleUrl: './combo-box.component.scss'
})
export class ComboBoxComponent {

  // --- ENTRADAS (Inputs) ---
  // Recibe la lista de opciones a mostrar en el desplegable.
  @Input() options: string[] = [];
  
  // Recibe la opción que está actualmente seleccionada.
  @Input() selectedOption: string = '';

  // --- SALIDAS (Outputs) ---
  // Emite un evento cuando el usuario selecciona una nueva opción.
  // Esto es para el evento (selectionChange).
  @Output() selectionChange = new EventEmitter<string>();

  // Emite un evento para soportar el "banana-in-a-box" [(selectedOption)].
  // Debe llamarse igual que el @Input pero con el sufijo 'Change'.
  @Output() selectedOptionChange = new EventEmitter<string>();

  // --- LÓGICA INTERNA ---
  // Este método se llama cuando el usuario cambia la selección en el <select> del HTML.
  onSelection(event: Event): void {
    const selectedValue = (event.target as HTMLSelectElement).value;
    // Emitimos el nuevo valor a través de ambos Outputs para cubrir los dos bindings.
    this.selectionChange.emit(selectedValue);
    this.selectedOptionChange.emit(selectedValue);
  }
}