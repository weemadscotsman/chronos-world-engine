
import { EngineMode } from '../types';

export interface WorldEvent {
  id: string;
  type: 'PERTURBATION' | 'MODE_CHANGE' | 'KINEMATIC' | 'SYSTEM';
  payload: string;
  strength: number; // 0-1
  timestamp: number;
  ttl: number;
  decayRate: number;
}

export class EventQueue {
  private queue: WorldEvent[] = [];
  private entropyBudget: number = 1.0;
  private maxPerturbations: Record<EngineMode, number> = {
    [EngineMode.AMBIENT]: 1,
    [EngineMode.POV]: 2,
    [EngineMode.DRAMATIC]: 3
  };

  constructor() {
    console.log('[EventQueue] Survival mode initialized');
  }

  enqueue(event: WorldEvent) {
    // VALVE 1: Semantic collision detection
    if (event.type === 'PERTURBATION') {
      this.handlePerturbationCollision(event);
    }

    // VALVE 2: Entropy budget check
    if (!this.checkEntropyBudget(event)) {
      console.warn('[EventQueue] DROP: Entropy budget exceeded');
      return;
    }

    // VALVE 3: Mode-based capacity limits
    // Note: currentMode is passed during processQueue, here we use a simple length check
    if (this.queue.length >= 5) {
      this.queue.shift(); // Hard limit overflow protection
    }

    this.queue.push(event);
    this.sortByPriority();
  }

  private handlePerturbationCollision(newEvent: WorldEvent) {
    this.queue = this.queue.filter(existing => {
      if (existing.type !== 'PERTURBATION') return true;
      
      const wordsA = existing.payload.toLowerCase().split(/\W+/);
      const wordsB = newEvent.payload.toLowerCase().split(/\W+/);
      const common = wordsA.filter(w => wordsB.includes(w) && w.length > 3);
      const similarity = common.length / Math.max(wordsA.length, wordsB.length);
      
      return similarity < 0.4; // Keep if distinct enough
    });
  }

  private checkEntropyBudget(event: WorldEvent): boolean {
    const currentEntropy = this.queue.reduce((sum, e) => sum + e.strength, 0);
    if (currentEntropy + event.strength > this.entropyBudget) {
      // Force accelerated decay of existing events to make room
      this.queue.forEach(e => { e.strength *= 0.7; });
      return (currentEntropy * 0.7) + event.strength <= this.entropyBudget;
    }
    return true;
  }

  public setEntropyBudget(budget: number) {
    this.entropyBudget = Math.max(0.1, Math.min(1.0, budget));
  }

  processQueue(currentMode: EngineMode): WorldEvent[] {
    const capacity = this.maxPerturbations[currentMode];
    
    // Apply natural decay
    this.queue.forEach(event => {
      const decayBase = currentMode === EngineMode.DRAMATIC ? 0.95 : 0.85;
      event.strength *= (decayBase * event.decayRate);
      event.ttl--;
    });

    // Filter dead events
    this.queue = this.queue.filter(e => e.strength > 0.05 && e.ttl > 0);
    
    // Enforce mode capacity
    if (this.queue.length > capacity) {
      this.queue.sort((a, b) => b.strength - a.strength);
      this.queue = this.queue.slice(0, capacity);
    }

    return this.queue;
  }

  private sortByPriority() {
    this.queue.sort((a, b) => b.strength - a.strength);
  }

  public getPerturbationCount(): number {
    return this.queue.filter(e => e.type === 'PERTURBATION').length;
  }
}
