export interface CharacterConfig {
  layers: Layer[];
  options: {
    [layerName: string]: Option[];
  };
}

export interface Layer {
  name: string;
  zIndex: number;
  displayName: string;
}

export interface Option {
  id: string;
  name: string;
  file: string;
}
