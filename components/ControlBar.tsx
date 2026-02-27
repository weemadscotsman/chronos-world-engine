
import React, { useState, useEffect } from 'react';
import { EngineMode, WorldState } from '../types';

interface ControlBarProps {
  onAddDelta: (d: string) => void;
  onModeChange: (m: EngineMode) => void;
  onNext: () => void;
  onToggleAuto: () => void;
  world: WorldState;
}

const ControlBar: React.FC<ControlBarProps> = ({ 
  onAddDelta, 
  onModeChange, 
  onNext, 
  onToggleAuto,
  world 
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddDelta(inputValue);
      setInputValue('');
    }
  };

  useEffect(() => {
    (window as any).startEngine = onNext;
  }, [onNext]);

  return (
    <footer className="h-28 bg-[#050505] border-t border-white/5 flex items-center px-8 gap-8 relative overflow-hidden z-20">
      <div className="flex flex-col gap-2.5 min-w-[200px]">
        <span className="text-[7px] font-mono text-gray-500 uppercase tracking-widest font-black">Mode_Selector</span>
        <div className="flex bg-black p-0.5 rounded border border-white/5">
          {Object.values(EngineMode).map(mode => (
            <button
              key={mode}
              onClick={() => onModeChange(mode)}
              className={`flex-1 py-1.5 rounded text-[8px] font-black tracking-widest uppercase transition-all duration-200 ${
                world.mode === mode 
                  ? 'bg-blue-600 text-white' 
                  : 'hover:bg-white/5 text-gray-600'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 relative pt-2">
        <span className="absolute top-0 left-0 text-[7px] font-mono text-gray-500 uppercase tracking-widest font-black">State_Perturbation</span>
        <input 
          type="text"
          placeholder="ENTER COMMAND..."
          className="w-full h-11 bg-black border border-white/10 rounded px-5 text-[10px] font-bold tracking-wider focus:border-blue-500/50 outline-none transition-all placeholder:text-gray-800 text-gray-300 font-mono"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button 
          type="submit"
          className="absolute right-2 top-4 px-4 py-1.5 bg-white text-black text-[8px] font-black tracking-widest uppercase rounded hover:bg-blue-600 hover:text-white transition-all shadow-lg"
        >
          INJECT
        </button>
      </form>

      <div className="flex items-center gap-4">
        <button 
            onClick={onToggleAuto}
            title="Auto-Iterate"
            className={`w-11 h-11 rounded border transition-all duration-300 flex items-center justify-center ${
                world.autoIterate 
                ? 'bg-blue-600/10 border-blue-500 text-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                : 'bg-black border-white/10 text-gray-600 hover:border-white/20'
            }`}
        >
            <svg className={`w-4 h-4 transition-transform duration-700 ${world.autoIterate ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
        </button>

        <button 
          onClick={onNext}
          disabled={world.status === 'generating' || world.autoIterate}
          className={`h-11 px-8 rounded font-black text-[9px] tracking-[0.2em] uppercase flex items-center gap-3 transition-all duration-300 ${
              world.status === 'generating' 
              ? 'bg-black text-gray-800 border border-white/5 opacity-50' 
              : world.autoIterate
              ? 'bg-blue-900/10 text-blue-900 border border-blue-500/20 opacity-30 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20 active:scale-95'
          }`}
        >
          {world.status === 'generating' ? 'SYNTHESIZING...' : 'EVOLVE'}
        </button>
      </div>
    </footer>
  );
};

export default ControlBar;
