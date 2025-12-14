import React from 'react';
import { Team } from '../types';

interface ScoreHeaderProps {
  scoreNous: number;
  scoreEux: number;
  target?: number;
  onTargetChange?: (newTarget: number) => void;
}

const ScoreHeader: React.FC<ScoreHeaderProps> = ({ scoreNous, scoreEux, target = 2000, onTargetChange }) => {
  const percentNous = Math.min((scoreNous / target) * 100, 100);
  const percentEux = Math.min((scoreEux / target) * 100, 100);

  const handleTargetClick = () => {
    if (!onTargetChange) return;
    const input = prompt("Entrez le nouvel objectif de score :", target.toString());
    if (input) {
      const val = parseInt(input, 10);
      if (!isNaN(val) && val > 0) {
        onTargetChange(val);
      }
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-6 mb-6">
      {/* Top Numbers Row */}
      <div className="flex justify-between items-end mb-6">
        {/* NOUS Section */}
        <div className="text-left w-1/3">
          <h2 className="text-gray-500 font-bold uppercase tracking-wider text-xs mb-1">Nous</h2>
          <div className="text-5xl font-extrabold text-blue-600 tabular-nums tracking-tight">
            {scoreNous}
          </div>
        </div>

        {/* VS / Target */}
        <div className="text-center w-1/3 pb-2 flex flex-col justify-end h-full">
          <button 
            onClick={handleTargetClick}
            className="group flex flex-col items-center justify-end h-full hover:bg-gray-50 rounded-lg p-2 -mb-2 transition-colors cursor-pointer w-full"
            title="Cliquez pour changer l'objectif"
          >
             <span className="text-gray-300 text-sm font-semibold uppercase tracking-wide group-hover:text-gray-400 transition-colors">Objectif</span>
             <div className="flex items-center gap-2 mt-1">
               <span className="text-gray-400 font-bold text-2xl group-hover:text-gray-600 transition-colors border-b border-dashed border-gray-300 group-hover:border-gray-500">
                 {target}
               </span>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 opacity-50 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
               </svg>
             </div>
          </button>
        </div>

        {/* EUX Section */}
        <div className="text-right w-1/3">
          <h2 className="text-gray-500 font-bold uppercase tracking-wider text-xs mb-1">Eux</h2>
          <div className="text-5xl font-extrabold text-red-600 tabular-nums tracking-tight">
            {scoreEux}
          </div>
        </div>
      </div>

      {/* Progress Bars Section */}
      <div className="space-y-4">
        
        {/* Nous Bar */}
        <div>
          <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1">
            <span className="text-blue-600">Nous</span>
            <span>{Math.round(percentNous)}%</span>
          </div>
          <div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-700 ease-out rounded-full" 
              style={{ width: `${percentNous}%` }}
            ></div>
          </div>
        </div>

        {/* Eux Bar */}
        <div>
          <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1">
            <span className="text-red-600">Eux</span>
            <span>{Math.round(percentEux)}%</span>
          </div>
          <div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-red-500 transition-all duration-700 ease-out rounded-full" 
              style={{ width: `${percentEux}%` }}
            ></div>
          </div>
        </div>

      </div>
      
    </div>
  );
};

export default ScoreHeader;