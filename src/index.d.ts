export interface Point { x: number; y: number }
export interface Sum { stroke: number; surprise: number; total: number; fields: number; field: number }
export function below(n: number): number;
export function measure(points: Point[], size?: number): number;
export function count(stroke: number, fields: number, surprise?: number): Sum;
export class Scribble {
  constructor(stroke: number, points?: Point[]);
  readonly stroke: number;
  readonly points: Point[];
  last: Sum | null;
  int(min: number, max: number): number;
  pick<T>(list: readonly T[]): T;
  degrees(): number;
  random(): number;
}
export interface Options { draw?(points: Point[]): void; tooShort?(): void; minimum?: number }
export function scribble(element: HTMLElement, done: (s: Scribble) => void, options?: Options): () => void;
