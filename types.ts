
export interface Message {
  id: string;
  role: 'user' | 'tara';
  text: string;
  timestamp: number;
}

export type TaraState = 'idle' | 'listening' | 'thinking' | 'talking';
