
export enum EngineMode {
  AMBIENT = 'Ambient',
  POV = 'POV',
  DRAMATIC = 'Dramatic'
}

export interface PromptDelta {
  text: string;
  strength: number; // 0.0 to 1.0
  id: string;
}

export interface KinematicState {
  head: number;
  torso: number;
  lArm: number;
  rArm: number;
  lLeg: number;
  rLeg: number;
  hands: number;
}

export interface WorldState {
  lastVideoMetadata: any | null; 
  lastVideoUri: string | null;
  basePrompt: string;
  activeDeltas: PromptDelta[];
  kinematics: KinematicState;
  generationCount: number;
  mode: EngineMode;
  status: 'idle' | 'generating' | 'error';
  autoIterate: boolean;
}

export interface ModeParams {
  cfgScale: number;
  promptDecay: number;
  motionBias: string;
  entropy: 'low' | 'medium' | 'high';
}

export const MODE_CONFIGS: Record<EngineMode, ModeParams> = {
  [EngineMode.AMBIENT]: {
    cfgScale: 1.5,
    promptDecay: 0.92,
    motionBias: 'slow cinematic drift, stable composition',
    entropy: 'low'
  },
  [EngineMode.POV]: {
    cfgScale: 2.5,
    promptDecay: 0.85,
    motionBias: 'forward momentum, first person perspective, rhythmic movement',
    entropy: 'medium'
  },
  [EngineMode.DRAMATIC]: {
    cfgScale: 4.0,
    promptDecay: 0.70,
    motionBias: 'dynamic handheld, extreme angles, high entropy chaos',
    entropy: 'high'
  }
};
