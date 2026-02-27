
import React, { useRef, useEffect, useState } from 'react';
import { WorldState } from '../types';

interface VideoStreamProps {
  videoUri: string | null;
  status: string;
  internalState: string;
  world: WorldState;
  log: string[];
  onInit: () => void;
}

const VideoStream: React.FC<VideoStreamProps> = ({ videoUri, status, internalState, world, log, onInit }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (videoRef.current && videoUri) {
      setError(null);
      videoRef.current.load();
      videoRef.current.play().catch(e => {
        console.error("DECODE_ERR:", e);
        setError("DECODE_FAIL: RELOAD_REQUIRED");
      });
    }
  }, [videoUri]);

  // @ts-ignore
  const drift = world.drift || 0;

  return (
    <div className="flex-1 relative flex items-center justify-center bg-black group">
      <div className="absolute inset-0 pointer-events-none z-20 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />
      
      {videoUri && !error ? (
        <>
          <video
            ref={videoRef}
            className={`w-full h-full object-cover transition-all duration-1000 ${status === 'generating' ? 'opacity-40 blur-3xl scale-110' : 'opacity-100 scale-100'}`}
            autoPlay
            loop
            muted
            playsInline
            key={videoUri}
          >
            <source src={videoUri} type="video/mp4" />
          </video>

          <div className="absolute top-8 right-8 z-30 flex flex-col items-end gap-2 pointer-events-none">
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black text-white/30 tracking-[0.2em] uppercase">Identity_Stability</span>
              <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${drift > 0.4 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-blue-500'}`} 
                  style={{ width: `${Math.max(0, (1 - drift) * 100)}%` }} 
                />
              </div>
            </div>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-tighter">
              Drift: <span className={drift > 0.4 ? 'text-red-400' : 'text-blue-400'}>{(drift * 100).toFixed(1)}%</span>
            </div>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080808]">
          <div className="noise-bg absolute inset-0 opacity-10 pointer-events-none" />
          
          <div className="relative z-10 w-full max-w-xl p-8 bg-black/60 border border-white/5 backdrop-blur-xl">
             <div className="flex items-center gap-4 mb-6">
                <div className={`w-3 h-3 rounded-full animate-pulse ${error ? 'bg-red-500' : 'bg-blue-500'}`} />
                <h2 className="text-xs font-black tracking-[0.5em] uppercase text-white/80">
                  {error ? 'Perception_Blocked' : 'Temporal_Void'}
                </h2>
             </div>
             
             <div className="space-y-1 mb-8 max-h-32 overflow-hidden opacity-40">
               {log.slice(0, 5).map((l, i) => (
                 <div key={i} className="text-[9px] text-blue-500 truncate font-mono uppercase">{l}</div>
               ))}
             </div>

             <button 
                disabled={status === 'generating'}
                onClick={onInit}
                className="w-full py-4 bg-white text-black text-[11px] font-black tracking-[0.4em] uppercase hover:bg-blue-500 hover:text-white transition-all shadow-2xl disabled:opacity-50"
             >
                {status === 'generating' ? 'INITIALIZING...' : 'INITIALIZE_CORE'}
             </button>
          </div>
        </div>
      )}

      {status === 'generating' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
           <div className="bg-black/90 border border-white/10 p-10 min-w-[320px] shadow-[0_0_80px_rgba(0,0,0,1)] text-center">
             <div className="flex gap-1.5 mb-8 justify-center">
               {[0, 1, 2].map(i => (
                 <div key={i} className="w-1.5 h-1.5 bg-blue-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
               ))}
             </div>
             <div className="text-xs font-black tracking-[0.5em] text-white uppercase mb-2">{internalState}</div>
             <div className="text-[9px] text-blue-400 opacity-40 uppercase tracking-widest">Neural_Path_Mapping...</div>
           </div>
        </div>
      )}

      <style>{`
        .noise-bg {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3BaseFilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/baseFilter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          filter: contrast(180%) brightness(15%);
        }
      `}</style>
    </div>
  );
};

export default VideoStream;
