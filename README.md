# 🕰️ Chronos World Engine (v1.1)
### Local Real-Time Autoregressive World Simulator

Chronos is a stateful video generation engine designed to treat AI video not as a series of clips, but as a continuous, interactive world state. Built on Gemini Veo 3.1, it implements a **Visual Hippocampus** to ensure perceptual continuity across infinite generation loops.

---

## 🧠 Core Philosophy
Unlike standard video generators, Chronos operates on the principle of **Stateful Autoregression**:
1. **Never Stop:** The world evolves in constant 1.2s-8s ticks.
2. **Perceptual Continuity:** Every frame is conditioned on the visual memory of the previous moments.
3. **Homeostasis:** The system monitors its own "drift" from the starting identity (Genesis) and self-regulates its entropy budget to prevent visual melting.

---

## 🛠️ System Architecture

### 1. The Engine (Kernel)
Located in `core/WorldEngine.ts`, this is the central nervous system. It orchestrates the flow between user input, kinematic state, and the video bridge.
- **Metabolic Regulation:** Adjusts "Entropy Budget" based on visual stability.
- **Context Distillation:** Summarizes recent events into a short-term semantic buffer.

### 2. The Visual Hippocampus (`core/VisualMemory.ts`)
A sensory organ powered by simulated **Qwen3 Multimodal Embeddings**.
- **Genesis Anchor:** Records the very first frame as the immutable world identity.
- **Drift Detection:** Uses cosine similarity in a 128-dim latent space to measure how far the current state has strayed from Genesis.
- **Homeostatic Feedback:** Triggers "Neural Cooldowns" when drift exceeds 35%.

### 3. The Scheduler & Governor
- **GenerationScheduler:** Manages the timing of Veo API calls and forces "Idle Breaths" to cleanse the prompt of accumulated semantic noise.
- **StabilityGovernor:** Blocks generations that contain too many conflicting perturbations or high-entropy prompts.

---

## 🕹️ Instruction Guide

### Initialization
1. **Select API Key:** Requires a paid Google Cloud Project key via the overlay.
2. **Initialize Core:** Click the central button to generate the "Genesis" state of your world.

### Interaction
- **State Perturbation:** Use the command bar to inject new elements (e.g., "heavy rain begins", "neon lights flicker").
- **Morphology Controls:** Use the V_AXIS and C_MASS sliders to adjust the latent kinematics of the scene.
- **Modes:** 
  - **Ambient:** High stability, low movement.
  - **POV:** High forward momentum.
  - **Dramatic:** High entropy, chaotic camera work.

---

## 🚀 Planned Upgrades (v2.0)

### 1. Semantic Object Persistence
- **Implementation:** Integration of Grounding DINO + SAM (Segment Anything Model).
- **Goal:** Track specific objects across frames so they don't "hallucinate" into different items during camera pans.

### 2. Audio-Visual Synesthesia
- **Implementation:** Gemini 2.5 Flash Native Audio integration.
- **Goal:** Real-time ambient soundscapes that react to the visual perturbations (e.g., rain starts visually -> thunder audio is synthesized).

### 3. Latent Rewind
- **Implementation:** Vector search over the Hippocampus memory bank.
- **Goal:** Allow the user to "scroll back" to a previous stable state if the world experiences total perceptual collapse (Drift > 80%).

### 4. Direct Neural Interface (MIDI/OSC)
- **Implementation:** WebMIDI API integration.
- **Goal:** Map the Kinematic State sliders to physical knobs and faders for "VJ-style" live world performance.

---

## ⚠️ Reliability Mechanisms
- **Anchor Reinforcement:** If drift is high, the engine automatically injects descriptions of the "Genesis" state back into the prompt.
- **Identity Cleanse:** Every 15 seconds, the scheduler performs an "Idle Breath," stripping all active perturbations to stabilize the core visual.
