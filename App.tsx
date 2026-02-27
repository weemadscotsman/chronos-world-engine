
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { EngineMode, WorldState, KinematicState } from './types';
import Sidebar from './components/Sidebar';
import VideoStream from './components/VideoStream';
import ControlBar from './components/ControlBar';
import KeySelectionOverlay from './components/KeySelectionOverlay';
import { WorldEngine } from './core/WorldEngine';

const App: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [progress, setProgress] = useState(0); 
  const [internalState, setInternalState] = useState<string>("SYSTEM_READY");
  const [log, setLog] = useState<string[]>(["KERNEL_BOOT_SUCCESS", "CHRONOS_IDLE"]);
  const [currentDrift, setCurrentDrift] = useState(0);
  
  const [world, setWorld] = useState<WorldState>({
    lastVideoMetadata: null,
    lastVideoUri: null,
    basePrompt: 'A vast clockwork landscape with giant rotating gears, gold and brass textures, volumetric fog',
    activeDeltas: [],
    kinematics: { head: 50, torso: 50, lArm: 50, rArm: 50, lLeg: 50, rLeg: 50, hands: 50 },
    generationCount: 0,
    mode: EngineMode.AMBIENT,
    status: 'idle',
    autoIterate: false
  });
  
  const engine = useRef<WorldEngine | null>(null);

  const addLog = useCallback((msg: string) => {
    const timestamp = (performance.now() / 1000).toFixed(2);
    setLog(prev => [`[${timestamp}s] ${msg}`, ...prev].slice(0, 100));
  }, []);

  useEffect(() => {
    if (!engine.current) {
      engine.current = new WorldEngine(world.basePrompt, world.kinematics);
    }
  }, []);

  const checkKey = useCallback(async () => {
    // @ts-ignore
    const selected = await window.aistudio.hasSelectedApiKey();
    setHasApiKey(selected);
    if (selected && engine.current) engine.current.setApiKey(process.env.API_KEY!);
  }, []);

  useEffect(() => { checkKey(); }, [checkKey]);

  useEffect(() => {
    let tickInterval: any;
    
    const runTick = async () => {
      if (world.autoIterate && engine.current && !engine.current.getIsGenerating()) {
        setInternalState("EVOLVING_WORLD");
        setProgress(20);
        
        try {
          await engine.current.step((update) => {
            setWorld(prev => ({
              ...prev,
              lastVideoUri: update.uri,
              lastVideoMetadata: update.metadata,
              generationCount: update.count,
              kinematics: update.kinematics
            }));
            setCurrentDrift(update.drift);
            setProgress(100);
            setInternalState("STATE_STABLE");
            setTimeout(() => setProgress(0), 1000);
          }, addLog);
        } catch (e: any) {
          addLog(`CRITICAL_ERR: ${e.message}`);
          setWorld(p => ({ ...p, autoIterate: false }));
        }
      }
    };

    tickInterval = setInterval(runTick, 3000);
    return () => clearInterval(tickInterval);
  }, [world.autoIterate, addLog]);

  useEffect(() => {
    if (engine.current) {
      engine.current.updateKinematics(world.kinematics);
      engine.current.setMode(world.mode);
    }
  }, [world.kinematics, world.mode]);

  const handleNext = async () => {
    if (engine.current && !engine.current.getIsGenerating()) {
      setInternalState("MANUAL_EVOLUTION");
      setProgress(10);
      engine.current.start();
      await engine.current.step((update) => {
        setWorld(prev => ({
          ...prev,
          lastVideoUri: update.uri,
          lastVideoMetadata: update.metadata,
          generationCount: update.count,
          kinematics: update.kinematics
        }));
        setCurrentDrift(update.drift);
        setProgress(100);
        engine.current?.stop();
      }, addLog);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-black text-white font-mono selection:bg-blue-500/40">
      {hasApiKey === false && <KeySelectionOverlay onKeySelected={() => setHasApiKey(true)} />}
      
      <Sidebar 
        world={world} 
        onUpdateBase={(b) => setWorld(p => ({ ...p, basePrompt: b }))} 
        onUpdateKinematic={(p, v) => setWorld(prev => ({ ...prev, kinematics: { ...prev.kinematics, [p]: v }}))}
        log={log} 
        engine={engine.current}
      />

      <main className="flex-1 flex flex-col relative bg-[#050505] overflow-hidden">
        <div className="absolute top-0 left-0 h-[2px] bg-blue-500 z-[100] transition-all duration-300" style={{ width: `${progress}%` }} />
        
        <VideoStream 
          videoUri={world.lastVideoUri} 
          status={engine.current?.getIsGenerating() ? 'generating' : 'idle'} 
          internalState={internalState} 
          world={{...world, drift: currentDrift} as any} 
          log={log} 
          onInit={handleNext}
        />

        <ControlBar 
          onAddDelta={(d) => engine.current?.injectPerturbation(d)} 
          onModeChange={(m) => setWorld(p => ({ ...p, mode: m }))} 
          onNext={handleNext}
          onToggleAuto={() => setWorld(p => ({ ...p, autoIterate: !p.autoIterate }))}
          world={world}
        />
      </main>
    </div>
  );
};

export default App;
