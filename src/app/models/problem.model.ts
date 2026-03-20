export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Problem {
  id: string;
  name: string;
  num?: string;
  diff: Difficulty;
  topic?: string;
  time?: string;
  notes?: string;
  date: string; // YYYY-MM-DD
}

export interface AppState {
  problems: Problem[];
  bestStreak: number;
  dailyGoal: number;
  challengeStart: string;
}
