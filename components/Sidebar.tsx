
import React from 'react';
import { WorldState, KinematicState } from '../types';
import StabilityMonitor from './StabilityMonitor';

interface SidebarProps {
  world: WorldState;
  onUpdateBase: (p: string) => void;
  onUpdateKinematic: (part: keyof KinematicState, val: number) => void;
  log: string[];
  engine: any;
}

const Sidebar: React.FC<SidebarProps> = ({ world, onUpdateBase, onUpdateKinematic, log, engine }) => {
  const kinematicParts: { key: keyof KinematicState; label: string }[] = [
    { key: 'head', label: 'V_AXIS' },
    { key: 'torso', label: 'C_MASS' },
    { key: 'lArm', label: 'L_ARM' },
    { key: 'rArm', label: 'R_ARM' },
  ];

  return (
    <aside className="w-80 border-r border-white/5 bg-[#080808] flex flex-col p-6 overflow-hidden z-30 shrink-0">
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-white/5">
        <div className="w-10 h-10 bg-blue-600 rounded-sm flex items-center justify-center font-black text-lg shadow-xl shadow-blue-600/20">C</div>
        <div>
          <h1 className="text-xs font-black tracking-[0.3em] uppercase">Chronos</h1>
          <div className="text-[9px] text-blue-500 font-bold tracking-[0.1em] uppercase opacity-50 mt-1">Kernel_Live_v1.1</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pr-2 custom-scrollbar">
        <section>
          <StabilityMonitor engine={engine} />
        </section>

        <section>
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-[10px] font-black uppercase text-white/30 tracking-[0.2em]">Morphology</h3>
            <span className="text-[8px] bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded border border-blue-500/20">ACTIVE</span>
          </div>
          <div className="space-y-6">
            {kinematicParts.map(part => (
              <div key={part.key} className="space-y-3">
                <div className="flex justify-between items-center">
                   <label className="text-[9px] text-white/40 tracking-tighter uppercase">{part.label}</label>
                   <span className="text-[10px] text-blue-400 font-black">{world.kinematics[part.key]}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={world.kinematics[part.key]}
                  onChange={(e) => onUpdateKinematic(part.key, parseInt(e.target.value))}
                  className="w-full h-[1px] bg-white/10 appearance-none cursor-pointer accent-blue-500 outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-black uppercase text-white/30 tracking-[0.2em] mb-4">World_Seed</h3>
          <textarea 
            className="w-full bg-black border border-white/5 rounded p-4 text-[11px] leading-relaxed focus:border-blue-500/30 outline-none transition-all min-h-[140px] resize-none text-white/60 font-mono shadow-inner"
            value={world.basePrompt}
            onChange={(e) => onUpdateBase(e.target.value)}
          />
        </section>

        <section className="flex-1 min-h-[250px] flex flex-col pb-4">
          <h3 className="text-[10px] font-black uppercase text-white/30 tracking-[0.2em] mb-4">Log_Buffer</h3>
          <div className="flex-1 bg-black/40 rounded border border-white/5 p-4 space-y-3 overflow-y-auto shadow-inner text-[10px] leading-snug">
            {log.map((m, i) => (
              <div key={i} className={`break-words ${
                i === 0 ? 'text-blue-400 font-black' : 
                m.includes('CRITICAL') ? 'text-red-500 font-bold' : 
                m.includes('SUCCESS') ? 'text-green-500' :
                'text-white/20'
              }`}>
                {m}
              </div>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1a1a1a; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
