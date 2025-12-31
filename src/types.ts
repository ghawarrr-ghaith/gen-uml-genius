export interface Diagram {
  id: string;
  code: string;
  prompt: string;
  timestamp: number;
  title: string;
}

export interface GenerationResponse {
  code: string;
  explanation?: string;
}

export enum DiagramType {
  Sequence = 'sequenceDiagram',
  Class = 'classDiagram',
  Flowchart = 'flowchart TD',
  State = 'stateDiagram-v2',
  ER = 'erDiagram',
  Gantt = 'gantt',
  Mindmap = 'mindmap',
  Auto = 'auto'
}

export type InputMode = 'ai' | 'manual';