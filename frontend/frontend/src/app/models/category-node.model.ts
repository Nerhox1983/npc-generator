export interface CategoryNode {
  id: string;          // Identificador único, ej: "legs"
  name: string;        // Nombre para mostrar, ej: "Legs"
  children?: CategoryNode[]; // Sub-categorías (recursividad aquí)
  renderLayer?: string;    // Nombre de la capa de renderizado, ej: "body", "eyes"
  zIndex?: number;         // Orden de apilamiento (números más altos van encima)
  dependsOn?: { layer: string, optionIdPrefix: string }; // Dependencia condicional
  options?: Option[];      // Opciones finales si no hay más hijos
}

/*export interface Sublayer {
  file: string;
  zOffset: number;
}

export interface Option {
  id: string;
  name: string;
  image: string;
  file: string; // Mantenemos este para los items normales
  sublayers?: Sublayer[]; // Añadimos este para los compuestos
  syncWith?: {
    layer: string;
    optionId: string;
  };
}*/
export interface SubLayer {
  url: string;
  zOffset: number;
}

export interface Option {
  id: string;
  name: string;
  image: string;
  file?: string;        // Opcional: para el cuerpo, ojos, etc.
  files?: SubLayer[];   // Opcional: para el peinado "carrot" y otros compuestos
  syncWith?: {
    layer: string;
    optionId: string;
  };
}