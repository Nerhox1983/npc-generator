export interface CategoryNode {
  id: string;          // Identificador único, ej: "legs"
  name: string;        // Nombre para mostrar, ej: "Legs"
  children?: CategoryNode[]; // Sub-categorías (recursividad aquí)
  renderLayer?: string;    // Nombre de la capa de renderizado, ej: "body", "eyes"
  zIndex?: number;         // Orden de apilamiento (números más altos van encima)
  dependsOn?: { layer: string, optionIdPrefix: string }; // Dependencia condicional
  options?: Option[];      // Opciones finales si no hay más hijos
}

export interface Option {
  id: string;          // Identificador único, ej: "pants_gray"
  name: string;        // Nombre para el radio button, ej: "Gray"
  image: string;       // Ruta a la imagen de vista previa
  file: string;        // Ruta a la imagen final para renderizar
  syncWith?: { layer: string, optionId: string }; // Sincronización con otra opción
}