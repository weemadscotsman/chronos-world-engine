
import { GoogleGenAI } from "@google/genai";
import { EngineMode } from '../types';

export async function generateVeoMoment({
  prompt,
  previousVideoRef,
  mode,
  ai,
}: {
  prompt: string;
  previousVideoRef: any;
  mode: EngineMode;
  ai: GoogleGenAI;
}) {
  let operation;
  const isInitial = !previousVideoRef;

  try {
    if (isInitial) {
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `${prompt}, cinematic 4k highly detailed`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });
    } else {
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-generate-preview',
        prompt,
        video: previousVideoRef,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });
    }

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) throw new Error(operation.error.message);

    const result = operation.response?.generatedVideos?.[0];
    if (!result || !result.video) throw new Error('Empty Veo response');

    return {
      videoRef: result.video,
      uri: result.video.uri
    };
  } catch (err: any) {
    if (err.message?.includes("Requested entity was not found")) {
      console.error("API_KEY_ERROR: Re-authentication required.");
      // GUIDELINE: Injected by system, usually means key is invalid or project not found
    }
    throw err;
  }
}
