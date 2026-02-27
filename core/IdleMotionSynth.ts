
import { EngineMode } from '../types';

export class IdleMotionSynth {
  private motionBiases: Record<EngineMode, string[]> = {
    [EngineMode.AMBIENT]: ['slight camera drift', 'gentle sway', 'slow pan'],
    [EngineMode.POV]: ['forward momentum', 'subjective movement', 'light head bob'],
    [EngineMode.DRAMATIC]: ['dynamic angles', 'unstable framing', 'nervous energy'],
  };

  generateMicroMotion(mode: EngineMode): { promptHint: string } {
    const biases = this.motionBiases[mode] || this.motionBiases[EngineMode.AMBIENT];
    const randomBias = biases[Math.floor(Math.random() * biases.length)];
    return { promptHint: `[${randomBias}]` };
  }
}
