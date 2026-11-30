export interface Player {
  id: string;
  name: string;
}

export interface Game {
  id: string;
  date: string; // ISO string format 'YYYY-MM-DD'
  opponent: string;
  score: string; // e.g., "5-3 W"
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  pim: number;
  gwg: number;
  ppg: number;
  shg: number;
  shots: number;
  toi: string; // e.g. "21:30"
  feeling: number; // 1-5
  notes?: string;
}

export interface SeasonStats {
  gamesPlayed: number;
  totalGoals: number;
  totalAssists: number;
  totalPoints: number;
  totalPlusMinus: number;
  totalPim: number;
  totalGwg: number;
  totalPpg: number;
  totalShg: number;
  totalShots: number;
  shootingPercentage: number;
}
