# 🧠 Visual Memory System (Hippocampus) Documentation

The Visual Memory system is the perceptual anchor of the Chronos World Engine. It prevents "visual hallucinations" and "state collapse" by monitoring the mathematical drift between the world's origin (Genesis) and its current state.

## 1. Perceptual Memory Structure
Every "moment" generated is committed to the memory bank as a `PerceptualMemory` object:
- **Temporal Index:** The linear sequence ID.
- **Multimodal Embedding:** A 128-dimensional latent vector representing the visual and semantic state.
- **Visual Signature:** A distilled, non-narrative descriptor of the scene's core identity.
- **Stability Score:** A metric (0.0 - 1.0) based on how consistent the current frame is with the immediate history.

## 2. Qwen3 Multimodal Embedding Simulation
Currently, the system uses a high-fidelity projection to simulate Qwen3's latent space:
- **Logic:** It hashes the visual signature and kinematic state into a deterministic pseudo-random 128-dim vector.
- **Purpose:** This provides a stable target for Cosine Similarity comparisons, ensuring that "similar" prompts result in "similar" mathematical neighborhoods.

## 3. Drift Detection Logic
Drift is calculated as the **Cosine Distance** between the current moment and the **Genesis Anchor**:
$$Drift = 1 - \frac{A \cdot B}{\|A\|\|B\|}$$
- **Thresholds:**
  - **< 0.15 (Low):** Perfect continuity. Growth metabolic rate is high.
  - **0.15 - 0.35 (Medium):** Minor drift. Entropy budget begins to contract.
  - **> 0.35 (High):** Perceptual Collapse risk. Triggers `Neural_Cooldown`.

## 4. Prompt Signature Extraction
To ensure memory is based on *what things are* rather than *what they are doing*, the system uses a **Signature Filter**:
1. **Narrative Stripping:** Removes verbs like "starts", "becomes", "moves".
2. **Temporal Cleaning:** Removes markers like "then", "suddenly".
3. **Distillation:** Isolates the first 5 significant nouns/adjectives (e.g., "giant rotating gears gold brass").

## 5. Homeostasis & Metabolic Regulation
The engine consumes this data to adjust its "metabolism" (Generation Configs):
- **Identity Reinforcement:** When drift is high, the Hippocampus retrieves the **Genesis Anchor** and injects its `visualSignature` back into the Veo prompt to pull the model back to the base reality.
- **Neural Cooldown:** Reduces the strength of user perturbations and micro-motion jitter to let the scene "settle."

## 6. Future Roadmap
- **Production Qwen3 Integration:** Swap the simulated vector generator for the live Qwen3-VL embedding API.
- **Latent Rewind:** Implementing a "Temporal Correction" where the user can force the engine to jump back to a historical moment with the highest Stability Score.