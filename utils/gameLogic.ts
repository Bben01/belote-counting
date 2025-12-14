import { Team, CoincheStatus, RoundResult } from '../types';

const TOTAL_CARDS_POINTS = 162;
const BELOTE_POINTS = 20;

// Valid standard contracts: 80 to 180.
// Special contracts: 250 (Capot), 270 (Capot Beloté sometimes used).
const VALID_CONTRACTS = [
  80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 
  250, 270
];

// --- AI / NLP Parsing Logic ---

export const parseInput = (text: string, currentTotalNous: number, currentTotalEux: number): RoundResult | null => {
  const normalized = text.toLowerCase().trim();

  // 1. Detect Taker
  let taker: Team = Team.NOUS; // Default
  
  if (/^(eux|ils|adv)/.test(normalized)) {
    taker = Team.EUX;
  } else if (/^(nous|on)/.test(normalized)) {
    taker = Team.NOUS;
  } else if (normalized.includes('eux') || normalized.includes('ils') || normalized.includes('adv')) {
    taker = Team.EUX;
  }

  // 2. Detect Coinche with shortcuts (cc, sc)
  let coinche = CoincheStatus.NONE;
  // \b ensures we match whole words (e.g., prevent matching inside a larger word if we added more commands)
  // 'surcoinche', 'sur', 'sc'
  if (normalized.includes('surcoinche') || /\b(sur|sc)\b/.test(normalized)) {
    coinche = CoincheStatus.SURCOINCHE;
  } 
  // 'coinche', 'cc'
  else if (normalized.includes('coinche') || /\bcc\b/.test(normalized)) {
    coinche = CoincheStatus.COINCHE;
  }

  // 3. Detect Belote with explicit ownership
  let beloteOwner: Team | null = null;
  if (normalized.includes('belote')) {
    const explicitNous = /(belote\s+nous|nous\s+belote)/.test(normalized);
    const explicitEux = /(belote\s+eux|eux\s+belote)/.test(normalized);

    if (explicitNous) {
      beloteOwner = Team.NOUS;
    } else if (explicitEux) {
      beloteOwner = Team.EUX;
    } else {
      beloteOwner = taker;
    }
  }

  // 4. Extract Numbers
  const allNumbersMatches = [...normalized.matchAll(/\d+/g)];
  const allNumbers = allNumbersMatches.map(m => parseInt(m[0]));
  
  let isCapot = normalized.includes('capot');

  // FIX: If no numbers found, only proceed if 'capot' is explicitly mentioned.
  if (allNumbers.length === 0 && !isCapot) return null;

  let contract = 0;

  // Identify Contract
  // Must be in VALID_CONTRACTS or be 250/270 implies capot
  const foundContract = allNumbers.find(n => VALID_CONTRACTS.includes(n));
  
  if (foundContract) {
    contract = foundContract;
    if (contract === 250 || contract === 270) isCapot = true;
  } else if (isCapot) {
    contract = 250;
  } else {
    // Fallback: If no valid contract found, try strictly the first number if it looks reasonable, 
    // but the request asked to restrict. If strictly respecting 80-180:
    // We'll take the first number that is >= 80.
    const fallback = allNumbers.find(n => n >= 80);
    contract = fallback || 0;
  }

  if (contract === 0) return null; // Invalid input if no contract found

  // Identify the "Points" number (the one that isn't the contract)
  // Logic: Find the first number that is NOT the contract index we just used.
  // Note: If user types "80 80", we assume Contract 80, Points 80.
  const contractIndex = allNumbers.indexOf(contract);
  let otherNum: number | undefined;
  
  if (contractIndex !== -1) {
    otherNum = allNumbers.find((n, idx) => idx !== contractIndex);
  } else {
    // If the contract was inferred (e.g. from 'capot' keyword) and not present in the numbers list,
    // then any number present is likely the points.
    if (allNumbers.length > 0) {
      otherNum = allNumbers[0];
    }
  }

  // 5. Interpret Points (Smart Attribution)
  // pointsScored must eventually represent what the TAKER scored in cards.
  let pointsScored = 0;

  // Explicit ownership check first
  const nousMatch = normalized.match(/(?:nous|on)\D*(\d+)/);
  const euxMatch = normalized.match(/(?:eux|ils|adv)\D*(\d+)/);
  
  const explicitNousPoints = nousMatch ? parseInt(nousMatch[1]) : null;
  const explicitEuxPoints = euxMatch ? parseInt(euxMatch[1]) : null;

  if (taker === Team.NOUS) {
    if (explicitEuxPoints !== null && explicitEuxPoints !== contract) {
      // "Nous 100, Eux 50" -> Taker (Nous) made 162 - 50 = 112
      pointsScored = TOTAL_CARDS_POINTS - explicitEuxPoints;
    } else if (explicitNousPoints !== null && explicitNousPoints !== contract) {
      // "Nous 100, Nous 112" -> Taker (Nous) made 112
      pointsScored = explicitNousPoints;
    } else if (otherNum !== undefined) {
      // Implicit: "Nous 100 20"
      // Smart Rule: If number is small (< 81), it's likely the defense's points.
      // If number is large (> 81), it's likely the taker's points.
      if (otherNum < 82) {
        pointsScored = TOTAL_CARDS_POINTS - otherNum;
      } else {
        pointsScored = otherNum;
      }
    } else {
      // No points specified
      if (normalized.includes('dedans') || normalized.includes('chute')) pointsScored = 0;
      else if (isCapot) pointsScored = 250;
      else pointsScored = contract; // Assume just made
    }
  } else { // Taker is EUX
    if (explicitNousPoints !== null && explicitNousPoints !== contract) {
      // "Eux 100, Nous 20" -> Taker (Eux) made 162 - 20 = 142
      pointsScored = TOTAL_CARDS_POINTS - explicitNousPoints;
    } else if (explicitEuxPoints !== null && explicitEuxPoints !== contract) {
      // "Eux 100, Eux 140" -> Taker (Eux) made 140
      pointsScored = explicitEuxPoints;
    } else if (otherNum !== undefined) {
      // Implicit: "Eux 100 13"
      if (otherNum < 82) {
        // Assume "13" is for Defense (Nous), so Taker (Eux) made 162 - 13
        pointsScored = TOTAL_CARDS_POINTS - otherNum;
      } else {
        // Assume "140" is for Taker
        pointsScored = otherNum;
      }
    } else {
      if (normalized.includes('dedans') || normalized.includes('chute')) pointsScored = 0;
      else if (isCapot) pointsScored = 250;
      else pointsScored = contract;
    }
  }

  return calculateScore({
    id: Date.now().toString(),
    rawInput: text,
    taker,
    contract,
    isCapot,
    pointsScored,
    beloteOwner,
    coinche,
    totalNous: currentTotalNous,
    totalEux: currentTotalEux
  });
};

// --- Scoring Rules Logic ---

const calculateScore = (data: Omit<RoundResult, 'deltaNous' | 'deltaEux' | 'totalNous' | 'totalEux' | 'isSuccess' | 'winner'> & { totalNous: number, totalEux: number }): RoundResult => {
  const { taker, contract, pointsScored, beloteOwner, coinche, totalNous, totalEux } = data;

  // Multiplier
  let multiplier = 1;
  if (coinche === CoincheStatus.COINCHE) multiplier = 2;
  if (coinche === CoincheStatus.SURCOINCHE) multiplier = 4;

  // Belote logic
  const belotePoints = beloteOwner ? BELOTE_POINTS : 0;
  const takerBelote = beloteOwner === taker ? BELOTE_POINTS : 0;
  
  // Success Logic
  let isSuccess = false;
  const isCapotContract = contract === 250 || contract === 270;

  if (isCapotContract) {
     // Capot: must make ALL tricks.
     // pointsScored = 250 (default success) 
     // OR pointsScored = 162 (derived from 'Defense 0' card points).
     // If pointsScored is 152 (defense 10), it fails.
     isSuccess = pointsScored >= 162; 
  } else {
     // Standard: Points + Belote >= Contract
     // Even if defense > attack, if contract is met, it works (standard Coinche).
     isSuccess = (pointsScored + takerBelote) >= contract;
  }

  let deltaNous = 0;
  let deltaEux = 0;
  let roundWinner = taker;

  if (isSuccess) {
    // --- SUCCESS ---
    roundWinner = taker;

    let takerPoints = 0;
    let defenderPoints = 0;

    let cardPointsTaker = pointsScored;
    let cardPointsDefender = 0;

    if (isCapotContract) {
      cardPointsTaker = 250; // Capot value
      cardPointsDefender = 0;
    } else {
      cardPointsDefender = TOTAL_CARDS_POINTS - cardPointsTaker;
    }

    takerPoints = cardPointsTaker + (contract * multiplier);
    defenderPoints = cardPointsDefender;

    // Belote goes to owner
    if (beloteOwner === taker) takerPoints += BELOTE_POINTS;
    if (beloteOwner && beloteOwner !== taker) defenderPoints += BELOTE_POINTS;

    if (taker === Team.NOUS) {
      deltaNous = takerPoints;
      deltaEux = defenderPoints;
    } else {
      deltaEux = takerPoints;
      deltaNous = defenderPoints;
    }

  } else {
    // --- FAILURE (Chute/Dedans) ---
    roundWinner = taker === Team.NOUS ? Team.EUX : Team.NOUS;
    
    let takerPoints = 0;
    
    // Calculation: 162 + (Contract * Mult)
    // NOTE: If Capot failed, Defense gets Contract(250) + 162 = 412 (plus belote)
    let defenderPoints = 162 + (contract * multiplier);

    if (beloteOwner) {
      defenderPoints += BELOTE_POINTS; // Belote always to defense if taker falls
    }

    if (taker === Team.NOUS) {
      deltaNous = takerPoints;
      deltaEux = defenderPoints;
    } else {
      deltaEux = takerPoints;
      deltaNous = defenderPoints;
    }
  }

  return {
    ...data,
    isSuccess,
    deltaNous,
    deltaEux,
    totalNous: totalNous + deltaNous,
    totalEux: totalEux + deltaEux,
    winner: roundWinner
  };
};