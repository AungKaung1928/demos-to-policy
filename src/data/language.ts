// so-arm100-vla at 0a9317f: README table of success per split, and runs/scene_overlap.json ("clean").
// Measured 2026-09-24: reach/push/lift/pick_place pooled, nominal physics, 20 episodes per evaluation seed,
// 3 or 4 seeds per (task, colour) cell, mean ± sd over evaluation seeds, one training seed per row.
// Corrected 2026-12-23: evaluation seeds that reuse a scene of the training demonstrations are left out.
export type Split = 'seen' | 'paraphrase' | 'combo'

export interface Encoder {
  id: string
  label: string
  score: Record<Split, [number, number]> // mean, sd
}

export const encoders: Encoder[] = [
  { id: 'minilm-film', label: 'MiniLM + FiLM', score: { seen: [0.102, 0.081], paraphrase: [0.098, 0.06], combo: [0.036, 0.051] } },
  { id: 'hashed', label: 'Hashed bag of words', score: { seen: [0.083, 0.04], paraphrase: [0.065, 0.046], combo: [0.029, 0.018] } },
  { id: 'minilm-nofilm', label: 'MiniLM, no FiLM', score: { seen: [0.127, 0.059], paraphrase: [0.099, 0.035], combo: [0.029, 0.026] } },
]

export const splits: Split[] = ['seen', 'paraphrase', 'combo']

/** True when the mean ± sd ranges of all encoders share a common part. */
export function rangesOverlap(split: Split): boolean {
  const s = encoders.map((e) => e.score[split])
  return Math.max(...s.map(([m, sd]) => m - sd)) <= Math.min(...s.map(([m, sd]) => m + sd))
}

export const source = { label: 'so-arm100-vla README, at a glance', ref: 'github.com/AungKaung1928/so-arm100-vla' }
