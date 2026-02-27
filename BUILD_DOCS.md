# 🏗️ Chronos Engineering & Build Documentation

This document outlines the technical implementation details for engineers maintaining or extending the Chronos World Engine.

## 1. Technical Stack
- **Frontend:** React 19 (ESM)
- **Styling:** Tailwind CSS
- **AI Orchestration:** Google Gemini API (@google/genai)
- **Model:** Veo 3.1 (Fast & High-Quality variants)
- **State Management:** Local React state with a singleton Core Engine instance.

## 2. Core Engine Pipeline
The generation cycle follows a strictly sequenced pipeline to ensure autoregressive stability:

1.  **Sensory Observation:** `VisualMemory.ts` compares the current latent state (prompt + kinematics) against the Genesis anchor.
2.  **Homeostatic Adjustment:** `WorldEngine.ts` calculates the entropy budget. If drift > 0.35, the engine triggers `Neural_Cooldown`.
3.  **Prompt Synthesis:**
    -   **Base:** The immutable world seed.
    -   **Context:** Semantic distillation of the last 2 cycles.
    -   **Motion:** Synthesized idle noise (drifts, sways).
    -   **Perturbations:** Active user-injected deltas with linear strength decay.
4.  **Governance:** `StabilityGovernor.ts` validates the resulting prompt for density and length limits.
5.  **Bridge Execution:** `veoBridge.ts` handles the multi-step polling process for video generation.

## 3. Deep-Dive Systems
For detailed logic on specific sub-systems, refer to:
- [Visual Memory System & Homeostasis](./VISUAL_MEMORY_SYSTEM.md)

## 4. The Visual Hippocampus (Latent Space)
We utilize a simulated 128-dimensional multimodal embedding to track state.
- **Drift Logic:** $1 - \cos(\theta)$ between current vector and Genesis vector.
- **Metabolic Throttle:**
  - `low`: 105% entropy (growth allowed)
  - `medium`: 90% entropy (stabilizing)
  - `high`: 70% entropy (aggressive identity reinforcement)

## 5. Prompt Engineering Patterns
Chronos utilizes "Observational Scripting" rather than "Imperative Scripting":
- **Bad:** "Change the color to red." (Causes visual whiplash)
- **Good:** "A deep crimson hue permeates the atmosphere." (Allows latent diffusion to blend the state)

## 6. Security & Key Management
The engine utilizes the AI Studio `openSelectKey()` protocol.
- **Race Condition Handling:** The UI assumes key success immediately upon dialog close to prevent hydration delays.
- **Auto-Injection:** `process.env.API_KEY` is utilized for both the `GoogleGenAI` initialization and the binary fetch for video URIs.

## 7. Development Lifecycle
To extend Chronos:
1.  Add new kinematic sliders in `types.ts` and `Sidebar.tsx`.
2.  Update `IdleMotionSynth.ts` to include specific camera behaviors for new modes.
3.  Modify `GenerationScheduler.ts` to adjust the "Idle Breath" interval for different levels of world volatility.