export interface CardData {
  id: string;
  text: string;
  timestamp: string;
  x: number;
  y: number;
  rotation: number;
  theme: 'classic' | 'urgent' | 'love';
  isPrinting: boolean;
}

export enum ProcessState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING', // AI thinking
  PRINTING = 'PRINTING',     // Animation playing
  DONE = 'DONE'
}