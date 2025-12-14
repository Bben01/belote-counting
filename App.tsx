import React, { useState, useEffect } from 'react';
import { RoundResult, GameState, Team } from './types';
import { parseInput } from './utils/gameLogic';
import ScoreHeader from './components/ScoreHeader';
import InputArea from './components/InputArea';
import ScoreTable from './components/ScoreTable';
import VictoryModal from './components/VictoryModal';

const STORAGE_KEY = 'belote_game_state';
const DEFAULT_TARGET = 2000;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    rounds: [],
    totalNous: 0,
    totalEux: 0,
    targetScore: DEFAULT_TARGET
  });

  // Simple history for the "Undo Reset" feature
  const [previousGame, setPreviousGame] = useState<GameState | null>(null);

  // Victory Modal State
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  // Determine winner based on dynamic target score
  const target = gameState.targetScore || DEFAULT_TARGET;
  const winningTeam = (gameState.totalNous >= target || gameState.totalEux >= target)
    ? (gameState.totalNous > gameState.totalEux ? Team.NOUS : (gameState.totalEux > gameState.totalNous ? Team.EUX : null))
    : null;

  // Effect to trigger modal when a winner is decided
  useEffect(() => {
    if (winningTeam) {
      setShowVictoryModal(true);
    } else {
      setShowVictoryModal(false);
    }
  }, [winningTeam]);

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure backward compatibility if targetScore missing
        if (!parsed.targetScore) parsed.targetScore = DEFAULT_TARGET;
        setGameState(parsed);
      } catch (e) {
        console.error("Failed to parse saved game", e);
      }
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
  }, [gameState]);

  const handleAddRound = (text: string) => {
    const newRound = parseInput(text, gameState.totalNous, gameState.totalEux);
    
    if (newRound) {
      setGameState(prev => ({
        ...prev,
        rounds: [...prev.rounds, newRound],
        totalNous: newRound.totalNous,
        totalEux: newRound.totalEux
      }));
    } else {
      throw new Error("Parsing failed");
    }
  };

  const handleDeleteRound = (id: string) => {
    setGameState(prev => {
      const filteredRounds = prev.rounds.filter(r => r.id !== id);
      
      let tNous = 0;
      let tEux = 0;
      
      filteredRounds.forEach(r => {
        tNous += r.deltaNous;
        tEux += r.deltaEux;
        r.totalNous = tNous;
        r.totalEux = tEux;
      });

      return {
        ...prev,
        rounds: filteredRounds,
        totalNous: tNous,
        totalEux: tEux
      };
    });
  };

  const handleReset = () => {
    // Save current state to history before wiping
    if (gameState.rounds.length > 0) {
      setPreviousGame(gameState);
    }
    
    setGameState({
      rounds: [],
      totalNous: 0,
      totalEux: 0,
      targetScore: gameState.targetScore // Keep target score
    });
    // Modal will close automatically via useEffect because winningTeam becomes null
  };

  const handleUndoReset = () => {
    if (previousGame) {
      setGameState(previousGame);
      setPreviousGame(null);
    }
  };

  const handleTargetChange = (newTarget: number) => {
    setGameState(prev => ({
      ...prev,
      targetScore: newTarget
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4 sm:px-6 lg:px-8 relative">
      
      {/* Victory Modal Overlay */}
      {showVictoryModal && winningTeam && (
        <VictoryModal 
          winner={winningTeam}
          scoreNous={gameState.totalNous}
          scoreEux={gameState.totalEux}
          onNewGame={handleReset}
          onClose={() => setShowVictoryModal(false)}
        />
      )}

      <div className="w-full max-w-4xl space-y-6">
        
        {/* Header Title & Controls */}
        <div className="flex justify-between items-center px-2">
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Belote/Coinche <span className="text-blue-600">Smart</span>Score
          </h1>
          
          <div className="flex gap-3">
            {previousGame && (
               <button 
                onClick={handleUndoReset}
                className="text-sm px-3 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors font-medium"
              >
                ↩ Annuler Reset
              </button>
            )}
            <button 
              onClick={handleReset}
              className="text-sm px-3 py-1 bg-white border border-gray-300 rounded text-gray-600 hover:bg-gray-100 transition-colors shadow-sm"
            >
              Nouvelle Partie
            </button>
          </div>
        </div>

        {/* Score Display */}
        <ScoreHeader 
          scoreNous={gameState.totalNous} 
          scoreEux={gameState.totalEux} 
          target={target}
          onTargetChange={handleTargetChange}
        />

        {/* Input Area */}
        <InputArea onAddRound={handleAddRound} />

        {/* Table */}
        <ScoreTable 
          rounds={gameState.rounds} 
          onDeleteRound={handleDeleteRound}
        />
        
        {/* Footer info */}
        <div className="text-center text-xs text-gray-400 mt-8">
           Données sauvegardées automatiquement. | Règles strictes : Belote passe à la défense si chute.
           <br/>Astuce : "Eux 150 13" (13 points défense) | "cc" pour coinche
        </div>
      </div>
    </div>
  );
};

export default App;