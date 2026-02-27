
import { EngineMode } from '../types';

export class StabilityGovernor {
  approveGeneration(prompt: string, mode: EngineMode): boolean {
    // Limit simultaneous perturbation density
    const perturbationCount = (prompt.match(/Perturb/g) || []).length;
    if (mode === EngineMode.AMBIENT && perturbationCount > 2) return false;
    if (perturbationCount > 5) return false;
    
    // Prevent prompt length overflow
    if (prompt.length > 1000) return false;

    return true;
  }
}
