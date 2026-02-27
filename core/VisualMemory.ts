
import { KinematicState } from '../types';

export interface PerceptualMemory {
  temporalIndex: number;
  embedding: number[]; 
  visualSignature: string; 
  promptAnchor: string;
  kinematics: KinematicState;
  stabilityScore: number;
  timestamp: number;
}

/**
 * VisualHippocampus (VisualMemory)
 * A sensory stabilizer that monitors the world's perceptual drift using 
 * simulated Qwen3 Multimodal Embeddings.
 */
export class VisualMemory {
  private memoryBank: PerceptualMemory[] = [];
  private genesisMemory: PerceptualMemory | null = null;
  private currentDrift: number = 0;
  private readonly DRIFT_THRESHOLD: number = 0.35;
  private readonly STABILITY_SAMPLES: number = 10;
  private maxCapacity = 100;

  public commit(
    temporalIndex: number,
    prompt: string,
    kinematics: KinematicState,
    stability: number
  ) {
    const embedding = this.generateEmbedding(prompt, kinematics);
    const visualSignature = this.extractVisualSignature(prompt);
    
    const memory: PerceptualMemory = {
      temporalIndex,
      embedding,
      visualSignature,
      promptAnchor: prompt,
      kinematics: { ...kinematics },
      stabilityScore: stability,
      timestamp: Date.now()
    };

    // Genesis defines the immutable identity baseline for the entire session
    if (!this.genesisMemory) {
      this.genesisMemory = memory;
    }

    this.memoryBank.push(memory);
    if (this.memoryBank.length > this.maxCapacity) {
      this.memoryBank.splice(1, 1); // Keep Genesis at index 0, evict index 1
    }

    this.currentDrift = this.calculateDrift(embedding);
  }

  public getDrift(): number {
    return this.currentDrift;
  }

  /**
   * Provides homeostatic feedback to the engine.
   * High drift leads to metabolic cooldown (low entropy adjustment).
   */
  public getHomeostaticFeedback() {
    const drift = this.currentDrift;
    const level = drift < 0.15 ? 'low' : drift < 0.35 ? 'medium' : 'high';
    
    return {
      drift,
      level,
      entropyAdjustment: level === 'high' ? 0.7 : level === 'medium' ? 0.9 : 1.05,
      requiresReinforcement: drift > 0.25,
      suggestedActions: level === 'high' ? ['Neural_Cooldown', 'Anchor_Reinforcement'] : []
    };
  }

  public getStableAnchors(count: number = 3): PerceptualMemory[] {
    return [...this.memoryBank]
      .sort((a, b) => b.stabilityScore - a.stabilityScore)
      .slice(0, count);
  }

  private calculateDrift(current: number[]): number {
    if (!this.genesisMemory) return 0;
    const similarity = this.cosineSimilarity(this.genesisMemory.embedding, current);
    return 1 - Math.max(0, similarity);
  }

  private extractVisualSignature(prompt: string): string {
    const narrativeMarkers = [
      'suddenly', 'then', 'next', 'after', 'before', 'begins',
      'starts', 'decides', 'wants', 'tries', 'attempts', 'perturb'
    ];
    let signature = prompt.toLowerCase();
    narrativeMarkers.forEach(marker => {
      signature = signature.replace(new RegExp(`\\b${marker}\\b`, 'g'), '');
    });
    // Extract first 5 significant visual descriptors
    return signature.split(/[.,]/)[0].trim().split(' ').slice(0, 5).join(' ');
  }

  private generateEmbedding(prompt: string, kinematics: KinematicState): number[] {
    // Simulated Qwen3 128-dim latent space projection
    const seed = prompt.length + Object.values(kinematics).reduce((a, b) => a + b, 0);
    const embedding: number[] = [];
    for (let i = 0; i < 128; i++) {
      embedding.push(Math.sin(seed * (i + 1) * 0.01) * 0.5 + 0.5);
    }
    return embedding;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0, mA = 0, mB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      mA += a[i] * a[i];
      mB += b[i] * b[i];
    }
    const mag = Math.sqrt(mA) * Math.sqrt(mB);
    return mag === 0 ? 0 : dot / mag;
  }

  public getDiagnostics() {
    return {
      totalMemories: this.memoryBank.length,
      currentDrift: this.currentDrift,
      driftLevel: this.getHomeostaticFeedback().level,
      recentStabilities: this.memoryBank.slice(-10).map(m => m.stabilityScore),
      suggestedActions: this.getHomeostaticFeedback().suggestedActions
    };
  }
}
