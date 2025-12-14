import React, { useState, KeyboardEvent } from 'react';
import { Team } from '../types';

interface InputAreaProps {
  onAddRound: (input: string) => void;
  lastTaker?: Team;
}

const InputArea: React.FC<InputAreaProps> = ({ onAddRound }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!text.trim()) return;
    try {
      onAddRound(text);
      setText('');
      setError(null);
    } catch (e) {
      setError("Format non reconnu. Essayez: 'Nous 90 100' ou 'Eux capot chute'");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Nouvelle donne
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ex: Eux 110 nous 28 + belote"
          className="flex-1 block w-full rounded-lg border-gray-300 border p-3 focus:border-blue-500 focus:ring-blue-500 shadow-sm text-lg bg-white text-gray-900 placeholder-gray-400"
          autoFocus
        />
        <button
          onClick={handleSubmit}
          className="bg-gray-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-md active:transform active:scale-95"
        >
          Ajouter
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 animate-pulse">{error}</p>
      )}
      <p className="mt-2 text-xs text-gray-400">
        Astuce: "Eux 150 13" (13 pts défense) | "Eux capot chute" | "cc" (Coinche)
      </p>
    </div>
  );
};

export default InputArea;