
import { EventQueue } from './EventQueue';
import { IdleMotionSynth } from './IdleMotionSynth';
import { StabilityGovernor } from './StabilityGovernor';
import { GenerationScheduler } from './GenerationScheduler';
import { VisualMemory } from './VisualMemory';
import { EngineMode, KinematicState } from '../types';
import { GoogleGenAI } from "@google/genai";

interface WorldMemory {
  lastVideoRef: any;
  baseAnchor: string;
  contextSummary: string;
  lastMode: EngineMode;
  lastKinematicState: KinematicState;
  temporalIndex: number;
}

export class WorldEngine {
  private memory: WorldMemory;
  private eventQueue: EventQueue;
  private motionSynth: IdleMotionSynth;
  private governor: StabilityGovernor;
  private scheduler: GenerationScheduler;
  private visualMemory: VisualMemory;
  
  private isRunning = false;
  private ai: GoogleGenAI | null = null;
  private entropyBudget = 1.0;

  constructor(initialPrompt: string, initialKinematics: KinematicState) {
    this.memory = {
      lastVideoRef: null,
      baseAnchor: initialPrompt,
      contextSummary: "",
      lastMode: EngineMode.AMBIENT,
      lastKinematicState: { ...initialKinematics },
      temporalIndex: 0,
    };

    this.eventQueue = new EventQueue();
    this.motionSynth = new IdleMotionSynth();
    this.governor = new StabilityGovernor();
    this.scheduler = new GenerationScheduler();
    this.visualMemory = new VisualMemory();
  }

  public setApiKey(key: string) {
    this.ai = new GoogleGenAI({ apiKey: key });
  }

  private sanitize(raw: string): string {
    const forbidden = [/(make|add|change|turn|suddenly|immediately|create)/i, /(explosion|tornado|avalanche)/i];
    let s = raw.toLowerCase();
    forbidden.forEach(p => s = s.replace(p, ''));
    return s.trim();
  }

  public async step(onUpdate: (data: any) => void, addLog: (m: string) => void) {
    if (!this.ai || !this.scheduler.isReady()) return;

    const feedback = this.visualMemory.getHomeostaticFeedback();
    this.entropyBudget = Math.max(0.2, this.entropyBudget * feedback.entropyAdjustment);
    this.eventQueue.setEntropyBudget(this.entropyBudget);

    if (feedback.level === 'high') {
      addLog(`ENGINE_RECOVERY: Drift critical (${(feedback.drift * 100).toFixed(1)}%)`);
    }

    const { promptHint } = this.motionSynth.generateMicroMotion(this.memory.lastMode);
    const activeEvents = this.eventQueue.processQueue(this.memory.lastMode);
    const eventString = activeEvents.map(e => e.payload).join(', ');

    // Autoregressive Prompt Synthesis
    let prompt = `${this.memory.baseAnchor}. ${this.memory.contextSummary}. ${promptHint}.`;
    if (eventString) prompt += ` Current State: ${eventString}.`;
    if (feedback.requiresReinforcement) prompt += ` Maintaining core identity.`;

    if (!this.governor.approveGeneration(prompt, this.memory.lastMode)) {
      addLog("GOVERNOR: Generation throttled - prompt too chaotic.");
      return;
    }

    await this.scheduler.generateNextMoment({
      prompt,
      memory: this.memory,
      ai: this.ai,
      onComplete: (videoRef, finalPrompt) => {
        this.memory.lastVideoRef = videoRef;
        this.memory.temporalIndex++;
        
        // Update Context Layer
        const observation = this.sanitize(finalPrompt.split('.').pop() || "");
        if (observation) {
          const parts = this.memory.contextSummary.split('.').filter(p => p.trim());
          parts.unshift(observation);
          this.memory.contextSummary = parts.slice(0, 2).join('. ');
        }

        this.visualMemory.commit(this.memory.temporalIndex, finalPrompt, this.memory.lastKinematicState, 1.0 - feedback.drift);

        onUpdate({
          uri: `${videoRef.uri}&key=${process.env.API_KEY}`,
          metadata: videoRef,
          count: this.memory.temporalIndex,
          kinematics: this.memory.lastKinematicState,
          drift: feedback.drift
        });
      }
    });
  }

  public injectPerturbation(text: string) {
    this.eventQueue.enqueue({
      id: Math.random().toString(36).substring(7),
      type: 'PERTURBATION',
      payload: text,
      strength: 1.0 * this.entropyBudget,
      timestamp: Date.now(),
      ttl: 5,
      decayRate: 0.9
    });
  }

  public getIsGenerating() { return !this.scheduler.isReady(); }
  public setMode(m: EngineMode) { this.memory.lastMode = m; }
  public updateKinematics(k: KinematicState) { this.memory.lastKinematicState = { ...k }; }
  public start() { this.isRunning = true; }
  public stop() { this.isRunning = false; }
  public getVisualDiagnostics() { return this.visualMemory.getDiagnostics(); }
}
