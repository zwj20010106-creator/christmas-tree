export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface TreeLayerProps {
  position: [number, number, number];
  scale: number;
  tierIndex: number;
}

export interface OrnamentProps {
  position: [number, number, number];
  color: string;
}