
import { GoogleGenAI } from "@google/genai";
import { generateVeoMoment } from './veoBridge';

interface GenerationRequest {
  prompt: string;
  memory: any;
  ai: GoogleGenAI;
}

export class GenerationScheduler {
  private isGenerating = false;
  private cooldownMs = 1200;
  private lastTickTime = 0;
  private lastForcedIdleTime = 0;
  private readonly FORCED_IDLE_INTERVAL = 15000; // 15s to force a "cleansing" idle breath

  isReady(): boolean {
    return !this.isGenerating && (Date.now() - this.lastTickTime > this.cooldownMs);
  }

  async generateNextMoment(request: GenerationRequest & {
    onComplete: (videoRef: any, promptUsed: string) => void;
  }): Promise<void> {
    if (this.isGenerating) return;

    const now = Date.now();
    let finalPrompt = request.prompt;

    // VALVE: If it's been too long since an idle breath, strip the prompt to identity only
    if (now - this.lastForcedIdleTime > this.FORCED_IDLE_INTERVAL) {
      console.log('[Scheduler] FORCING IDLE BREATH (IDENTITY_CLEANSE)');
      finalPrompt = `${request.memory.baseAnchor}. stable state.`;
      this.lastForcedIdleTime = now;
    }

    this.isGenerating = true;

    try {
      const result = await generateVeoMoment({
        prompt: finalPrompt,
        previousVideoRef: request.memory.lastVideoRef,
        mode: request.memory.lastMode,
        ai: request.ai
      });

      this.lastTickTime = Date.now();
      request.onComplete(result.videoRef, finalPrompt);
    } catch (error) {
      console.error('[Scheduler] Veo failed:', error);
    } finally {
      this.isGenerating = false;
    }
  }
}
