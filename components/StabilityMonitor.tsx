
import React, { useState, useEffect } from 'react';

interface StabilityMonitorProps {
  engine: any;
}

const StabilityMonitor: React.FC<StabilityMonitorProps> = ({ engine }) => {
  const [metrics, setMetrics] = useState<any>(null);
  
  useEffect(() => {
    if (!engine) return;
    const interval = setInterval(() => {
      const diag = engine.getVisualDiagnostics();
      if (diag) setMetrics(diag);
    }, 1500);
    return () => clearInterval(interval);
  }, [engine]);

  if (!metrics) return null;

  const drift = metrics.currentDrift || 0;
  const level = metrics.driftLevel || 'low';
  
  const driftColor = 
    level === 'low' ? 'bg-blue-500' :
    level === 'medium' ? 'bg-yellow-500' : 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]';

  return (
    <div className="bg-black/90 border border-white/10 rounded-lg p-5 font-mono text-[10px] space-y-4 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 blur-2xl pointer-events-none" />
      
      <div className="flex justify-between items-center text-white/40 uppercase tracking-[0.2em] font-black">
        <span className="flex items-center gap-2">
          <span className="w-1 h-1 bg-blue-500 animate-ping" />
          Sensory_Hippocampus
        </span>
        <span className={level === 'high' ? 'text-red-500 animate-pulse' : 'text-blue-500'}>
          {level.toUpperCase()}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-end">
          <span className="text-white/20 text-[9px]">PERCEPTUAL_DRIFT_INDEX</span>
          <span className={`text-xs font-black ${level === 'high' ? 'text-red-400' : 'text-blue-400'}`}>
            {(drift * 100).toFixed(1)}%
          </span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div 
            className={`h-full transition-all duration-1000 ${driftColor}`} 
            style={{ width: `${Math.min(100, drift * 100)}%` }} 
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-1">
        <div className="space-y-1">
          <span className="text-white/20 text-[8px] uppercase">Homeostasis</span>
          <div className="flex flex-wrap gap-1">
            {metrics.suggestedActions?.length > 0 ? (
              metrics.suggestedActions.map((action: string, i: number) => (
                <span key={i} className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-blue-400 text-[8px] uppercase">
                  {action}
                </span>
              ))
            ) : (
              <span className="text-blue-500/30 text-[8px]">Steady_State</span>
            )}
          </div>
        </div>
        
        <div className="space-y-1">
          <span className="text-white/20 text-[8px] uppercase text-right block">Latent_Stability</span>
          <div className="flex gap-0.5 items-end h-6 justify-end">
            {(metrics.recentStabilities || []).map((s: number, i: number) => (
              <div 
                key={i} 
                className="w-1.5 bg-blue-500/10 rounded-t-sm transition-all duration-700" 
                style={{ 
                  height: `${s * 100}%`, 
                  backgroundColor: s > 0.8 ? 'rgba(59,130,246,0.5)' : s > 0.5 ? 'rgba(234,179,8,0.5)' : 'rgba(239,68,68,0.5)' 
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StabilityMonitor;
