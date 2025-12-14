export enum Team {
  NOUS = 'NOUS',
  EUX = 'EUX'
}

export enum CoincheStatus {
  NONE = 'NONE',
  COINCHE = 'COINCHE',
  SURCOINCHE = 'SURCOINCHE'
}

export interface RoundResult {
  id: string;
  rawInput: string;
  taker: Team;
  contract: number; // 80 to 180, or 250/270 for Capot
  isCapot: boolean;
  pointsScored: number; // Raw card points (0-162) made by the Taker
  beloteOwner: Team | null; // Who had the belote
  coinche: CoincheStatus;
  
  // Calculated Results
  isSuccess: boolean;
  deltaNous: number;
  deltaEux: number;
  totalNous: number;
  totalEux: number;
  winner: Team; // Round winner (usually taker if success, or defense if fail)
}

export interface GameState {
  rounds: RoundResult[];
  totalNous: number;
  totalEux: number;
  targetScore: number; // Customizable target (default 2000)
}