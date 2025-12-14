import React, { useEffect, useRef } from 'react';
import { RoundResult, Team, CoincheStatus } from '../types';

interface ScoreTableProps {
  rounds: RoundResult[];
  onDeleteRound: (id: string) => void;
}

const ScoreTable: React.FC<ScoreTableProps> = ({ rounds, onDeleteRound }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [rounds]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col max-h-[500px]">
      <div className="overflow-x-auto overflow-y-auto flex-1">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0 z-10 border-b border-gray-200">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold w-10 text-center">#</th>
              <th scope="col" className="px-4 py-3 font-semibold">Description</th>
              <th scope="col" className="px-4 py-3 font-semibold text-center">Contrat</th>
              <th scope="col" className="px-4 py-3 font-semibold text-center">Points (Nous)</th>
              <th scope="col" className="px-4 py-3 font-semibold text-center">Points (Eux)</th>
              <th scope="col" className="px-4 py-3 font-semibold text-right text-blue-700 bg-blue-50">Total Nous</th>
              <th scope="col" className="px-4 py-3 font-semibold text-right text-red-700 bg-red-50">Total Eux</th>
              <th scope="col" className="px-2 py-3 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rounds.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400 italic">
                  Aucune donne enregistrée. Commencez par entrer un score.
                </td>
              </tr>
            ) : (
              rounds.map((round, index) => {
                // Background logic: Greenish if Taker won, Reddish if Taker lost
                const isDedans = !round.isSuccess;
                let rowClass = "border-b hover:bg-gray-50 transition-colors";
                
                // Optional: Highlight who took
                // If Nous took and won: Light Blue/Green? 
                // Let's keep it simple Excel style mostly, maybe subtle indication
                
                return (
                  <tr key={round.id} className={rowClass}>
                    <td className="px-4 py-3 font-mono text-gray-500 text-center">{index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 truncate max-w-[150px]" title={round.rawInput}>
                          {round.rawInput}
                        </span>
                        <span className="text-xs text-gray-400">
                           {round.taker} {round.isSuccess ? '✓' : '✗'} 
                           {round.beloteOwner ? ` + Belote (${round.beloteOwner})` : ''}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${round.isSuccess ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {round.contract === 250 ? 'CAPOT' : round.contract}
                        {round.coinche === CoincheStatus.COINCHE && ' (C)'}
                        {round.coinche === CoincheStatus.SURCOINCHE && ' (SC)'}
                      </span>
                    </td>
                    
                    <td className={`px-4 py-3 text-center font-semibold ${round.deltaNous > 0 ? 'text-gray-900' : 'text-gray-300'}`}>
                      {round.deltaNous > 0 ? `+${round.deltaNous}` : '-'}
                    </td>
                    <td className={`px-4 py-3 text-center font-semibold ${round.deltaEux > 0 ? 'text-gray-900' : 'text-gray-300'}`}>
                      {round.deltaEux > 0 ? `+${round.deltaEux}` : '-'}
                    </td>
                    
                    <td className="px-4 py-3 text-right font-bold text-blue-700 bg-blue-50/50">
                      {round.totalNous}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-red-700 bg-red-50/50">
                      {round.totalEux}
                    </td>
                    <td className="px-2 py-3 text-right">
                       <button 
                         onClick={() => onDeleteRound(round.id)}
                         className="text-gray-300 hover:text-red-500 transition-colors p-1"
                         title="Supprimer la ligne"
                       >
                         &times;
                       </button>
                    </td>
                  </tr>
                );
              })
            )}
            <div ref={bottomRef} />
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScoreTable;