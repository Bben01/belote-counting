import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Team } from '../types';

interface VictoryModalProps {
  winner: Team;
  scoreNous: number;
  scoreEux: number;
  onNewGame: () => void;
  onClose: () => void;
}

const VictoryModal: React.FC<VictoryModalProps> = ({ winner, scoreNous, scoreEux, onNewGame, onClose }) => {
  const isNous = winner === Team.NOUS;
  
  useEffect(() => {
    // Trigger confetti
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      // Since particles fall down, start a bit higher than random
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center transform transition-all scale-100">
        
        {/* Trophy Icon */}
        <div className="mx-auto mb-6 w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center text-4xl shadow-inner">
          🏆
        </div>

        <h2 className="text-gray-500 uppercase tracking-widest text-sm font-bold mb-2">Vainqueur</h2>
        
        <div className={`text-5xl font-black mb-6 ${isNous ? 'text-blue-600' : 'text-red-600'}`}>
          {isNous ? 'NOUS !' : 'EUX !'}
        </div>

        <div className="flex justify-center items-center gap-8 mb-8 border-t border-b border-gray-100 py-4">
          <div className="text-center">
            <div className="text-xs text-gray-400 font-bold mb-1">NOUS</div>
            <div className={`text-2xl font-bold ${isNous ? 'text-blue-600' : 'text-gray-400'}`}>
              {scoreNous}
            </div>
          </div>
          <div className="text-gray-300 font-light text-2xl">vs</div>
          <div className="text-center">
            <div className="text-xs text-gray-400 font-bold mb-1">EUX</div>
            <div className={`text-2xl font-bold ${!isNous ? 'text-red-600' : 'text-gray-400'}`}>
              {scoreEux}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onNewGame}
            className={`w-full py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${
              isNous ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Nouvelle Partie
          </button>
          
          <button
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl font-medium text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Fermer et voir le tableau
          </button>
        </div>

      </div>
    </div>
  );
};

export default VictoryModal;