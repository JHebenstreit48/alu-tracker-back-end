export interface StatsTextResult {
  text: string;
  changes: string[];
  problems: string[];
}

export interface CarFix {
  changes: number;
  problems: number;
}